const REMEDY_MAP = require('./ComplementaryMap');

const SyncScoreCalculator = {

  /**
   * 1. Calculate Similarity (Resonance) console
   * STRATEGY: Work + Learning + Strengths
   * LOGIC: Dice Coefficient (Intersection / Average Size)
   * WHY: This feels more accurate for small tag lists than Jaccard.
   */
  calculateResonance(userA, userB) {
    const tagsA = [
      ...(userA.work_tags || []), 
      ...(userA.learning_tags || []),
      ...(userA.strength_tags || []) 
    ];
    
    const tagsB = [
      ...(userB.work_tags || []), 
      ...(userB.learning_tags || []),
      ...(userB.strength_tags || [])
    ];

    if (tagsA.length === 0 || tagsB.length === 0) return 0;

    // 1. Find Intersection
    const intersection = tagsA.filter(tag => tagsB.includes(tag)).length;
    
    // 2. Find Average Profile Size
    const avgSize = (tagsA.length + tagsB.length) / 2;


    // 3. Calculate Raw Score (Dice Coefficient)
    // Example: 2 matches / 5 avg tags = 0.40
    const rawScore = intersection / avgSize;

    // 4. Scoring Curve (Adjusted)
    // Since 40% match is excellent in human psychology, we want that to equal ~80-85%.
    // Multiplier of 2.1 does this perfectly (0.4 * 2.1 = 0.84)
    let adjustedScore = rawScore * 1.9; 
    
    if(Math.round(adjustedScore * 100)>= 100){
      return 99;
    }
    else{
      return Math.round(adjustedScore * 100);
    }
  },

  /**
   * 2. Calculate Complementarity (Harmony)
   * STRATEGY: (Weakness vs Strength) + (Work vs Work)
   * LOGIC: "Do you fix my blind spots?" (Remedy) + "Does your style balance mine?" (Balance)
   */
  calculateHarmony(userA, userB) {
    // --- Sub-Score A: The Antidote (Weakness vs. Strength) ---
    // How well does B cure A's weaknesses?
    const remedyAtoB = this._checkMatches(userA.weakness_tags, userB.strength_tags);
    // How well does A cure B's weaknesses?
    const remedyBtoA = this._checkMatches(userB.weakness_tags, userA.strength_tags);
    
    // Average Remedy Score
    const remedyScore = (remedyAtoB + remedyBtoA) / 2;



    // --- Sub-Score B: The Balance (Work vs. Work) ---
    // How well does B's Work Style balance A's Work Style? (e.g. Visionary <-> Detail Oriented)
    // We check if A's work tags need B's work tags based on the map
    const balanceAtoB = this._checkMatches(userA.work_tags, userB.work_tags);
    const balanceBtoA = this._checkMatches(userB.work_tags, userA.work_tags);

    // Average Balance Score
    const balanceScore = (balanceAtoB + balanceBtoA) / 2;



    // --- FINAL WEIGHTED AVERAGE ---
    // We give more weight (60%) to curing Weaknesses (Remedy) 
    // and less weight (40%) to Balancing Work Styles.
    const finalHarmony = (remedyScore * 0.6) + (balanceScore * 0.4);

    return Math.round(finalHarmony);
  },


  /**
   * Helper: Checks matches against the REMEDY_MAP
   * @param {Array} needs - The tags representing needs (Weaknesses or Work Styles)
   * @param {Array} offers - The tags representing solutions (Strengths or Work Styles)
   */
  _checkMatches(needs = [], offers = []) {
    if (!needs || needs.length === 0) return 0;
    
    let hits = 0;
    
    needs.forEach(needTag => {
      // Get the list of "cures" or "partners" for this specific tag
      const requiredMatches = REMEDY_MAP[needTag] || [];
      
      // Check if the other person has ANY of the required matching tags
      const hasMatch = offers.some(offerTag => requiredMatches.includes(offerTag));
      
      if (hasMatch) hits++;
    });

    // SCORING CURVE:
    // If you cover 40% of my needs, that is an excellent partner in real life.
    // It is unrealistic to find someone who fixes 100% of your issues.
    // Logic: 0.4 coverage ratio * 2.5 = 1.0 (100%)
    const coverageRatio = hits / needs.length;
    let score = coverageRatio * 2; 

    return Math.min(Math.round(score * 100), 100);
  },

  /**
   * 3. Master Function
   * Returns full breakdown for the UI
   */
  getFullSyncProfile(userA, userB) {
    const resonance = this.calculateResonance(userA, userB);
    const harmony = this.calculateHarmony(userA, userB);
    
    // Abstract Score (The single number shown on cards)
    // We prioritize Complementarity (Harmony) slightly for long-term value
    const overall = Math.round((resonance * 0.4) + (harmony * 0.6));


    return {
      resonance: resonance, // Display as "Vibe Match"
      harmony: harmony,     // Display as "Growth Match"
      overall: overall      // Display as "Sync Score"
    };
  }
};

module.exports = SyncScoreCalculator;