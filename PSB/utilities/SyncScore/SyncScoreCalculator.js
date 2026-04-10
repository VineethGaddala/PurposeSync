// const REMEDY_MAP = require('./ComplementaryMap');

// const SyncScoreCalculator = {

//   /**
//    * 1. Calculate Similarity (Resonance)
//    */
//   calculateResonance(userA, userB) {
//     // Combine tags (work, learning, strengths)
//     // Note: This allows duplicates (e.g. if "Creative" is in Work AND Strength).
//     // This is good—it means that trait is "louder" in the profile.
//     const tagsA = [
//       ...(userA.work_tags || []), 
//       ...(userA.learning_tags || []),
//       ...(userA.strength_tags || []) 
//     ];
    
//     const tagsB = [
//       ...(userB.work_tags || []), 
//       ...(userB.learning_tags || []),
//       ...(userB.strength_tags || [])
//     ];

//     if (tagsA.length === 0 || tagsB.length === 0) return 0;

//     // 1. Find Intersection
//     const intersection = tagsA.filter(tag => tagsB.includes(tag)).length;
    
//     // 2. Find Average Profile Size
//     const avgSize = (tagsA.length + tagsB.length) / 2;

//     // 3. Calculate Raw Score (Dice Coefficient)
//     const rawScore = intersection / avgSize;

//     // 4. Scoring Curve
//     // 40% raw match becomes ~80% score
//     let adjustedScore = rawScore * 1.9; // Slightly adjusted from 1.9 to be cleaner
    
//     return Math.min(Math.round(adjustedScore * 100), 99);
//   },

//   /**
//    * 2. Calculate Complementarity (Harmony)
//    */
//   calculateHarmony(userA, userB) {
//     // --- Sub-Score A: The Antidote (Weakness vs. Strength) ---
//     // USE MAP: Yes. We need to convert Weakness -> Strength using REMEDY_MAP.
//     const remedyAtoB = this._checkMatches(userA.weakness_tags, userB.strength_tags, true);
//     const remedyBtoA = this._checkMatches(userB.weakness_tags, userA.strength_tags, true);
    
//     const remedyScore = (remedyAtoB + remedyBtoA) / 2;

//     // --- Sub-Score B: The Balance (Work vs. Work) ---
//     const calculateBalanceScore = (sourceTags, targetTags) => {
//         if (!sourceTags || sourceTags.length === 0 || !targetTags || targetTags.length === 0) return 0;

//         // 1. MAP: Keys must match the exact strings from your workTags generator
//         const BALANCE_MAP = {
//             // --- ARCHETYPES ---
//             'High-Octane Doer':     ['System Architect', 'Visionary Planner', 'Steady Anchor', 'Listener'],
//             'System Architect':     ['High-Octane Doer', 'Disruptive Innovator', 'Creative Diplomat', 'Initiator'],
//             'Rapid Processor':      ['Intuitive Creator', 'Deep Diver', 'Steady Anchor', 'Listener'],
//             'Visionary Planner':    ['High-Octane Doer', 'Rapid Executor', 'Craftsman', 'Detail Oriented'],
//             'Natural Leader':       ['Collaborative Partner', 'Loyal Ally', 'Behind-the-Scenes Strategist'],
//             'Authority Challenger': ['Creative Diplomat', 'Peace-Keeper', 'Listener', 'Collaborative Partner'],
//             'Creative Diplomat':    ['System Architect', 'Commanding Leader', 'Goal-Fixer', 'Driver'],
//             'Intuitive Creator':    ['Rapid Processor', 'Architect', 'Disciplined Strategist'],
//             'Disciplined Strategist': ['Creative Diplomat', 'Flow State Worker', 'Innovator'],

//             // --- PACE ---
//             'Steady Anchor':  ['Rapid Executor', 'Disruptive Innovator', 'Flow State Worker', 'Initiator'],
//             'Rapid Executor': ['Steady Anchor', 'Deep Diver', 'Listener', 'Incubator'],
//             'Flow State Worker': ['Goal-Fixer', 'Disciplined Strategist', 'Root-Breaker'],
//             'Adaptive Mover': ['System Architect', 'Commanding Leader', 'Visionary'],

//             // --- ROLE ---
//             'Behind-the-Scenes Strategist': ['Natural Leader', 'Commanding Leader', 'Disruptive Innovator'],
//             'Disruptive Innovator': ['System Architect', 'Steady Anchor', 'Preserver'],
//             'Commanding Leader':    ['Collaborative Partner', 'Loyal Ally', 'Supporter'],
//             'Collaborative Partner': ['Natural Leader', 'High-Octane Doer', 'Initiator'],

//             // --- NAKSHATRAS (Examples - Add the key ones) ---
//             'Initiator': ['Finisher', 'Steady Anchor', 'Incubator'],
//             'Incubator': ['Initiator', 'Rapid Executor'],
//             'Cutter':    ['Healer', 'Binder', 'Nurturer'],
//             'Healer':    ['Cutter', 'Warrior'],
//             'Listener':  ['Speaker', 'Commander', 'Orator'],
//             'Visionary': ['Architect', 'Builder', 'Doer'] 
//             // Tip: You don't need all 27 here, just the ones that have strong opposites.
//         };

//         let balancedTraits = 0;
//         let scorableTags = 0;

//         sourceTags.forEach(myTag => {
//             const validComplements = BALANCE_MAP[myTag];
            
//             // If this tag is in our map (it's a "balance-able" trait)
//             if (validComplements) {
//                 scorableTags++;
//                 // Check if partner has any of the needed complements
//                 const hasBalance = targetTags.some(theirTag => validComplements.includes(theirTag));
//                 if (hasBalance) balancedTraits++;
//             }
//         });

//         console.log(`Balance Calculation: ${balancedTraits} balanced traits out of ${scorableTags} scorable tags.`);

//         if (scorableTags === 0) return 0; // Avoid division by zero

//         return (balancedTraits / scorableTags) * 100;
//     };

//     const balanceAtoB = calculateBalanceScore(userA.work_tags || [], userB.work_tags || []);
//     const balanceBtoA = calculateBalanceScore(userB.work_tags || [], userA.work_tags || []);

//     const balanceScore = (balanceAtoB + balanceBtoA) / 2;

//     // --- FINAL WEIGHTED AVERAGE ---
//     // 60% Remedy (Fixing problems), 40% Balance (Working together)
//     const finalHarmony = (remedyScore * 0.6) + (balanceScore * 0.4);

//     return Math.round(finalHarmony);
//   },

//   /**
//    * Helper: Checks matches
//    * @param {Array} needs - The source tags (Weaknesses or Needed Styles)
//    * @param {Array} offers - The target tags (Strengths or Work Styles)
//    * @param {Boolean} useMap - If true, looks up 'needs' in REMEDY_MAP. If false, compares directly.
//    */
//   _checkMatches(needs = [], offers = [], useMap = true) {
//     const safeOffers = offers || [];
//     if (!needs || needs.length === 0 || safeOffers.length === 0) return 0;
    
//     let hits = 0;
    
//     needs.forEach(needTag => {
//       let requiredMatches;

//       if (useMap) {
//         // Indirect Match: Look up the "cure" in the map
//         requiredMatches = REMEDY_MAP[needTag] || [];
//       } else {
//         // Direct Match: The need IS the required tag
//         requiredMatches = [needTag];
//       }
      
//       // Check if the other person has ANY of the required tags
//       const hasMatch = safeOffers.some(offerTag => requiredMatches.includes(offerTag));
      
//       if (hasMatch) hits++;
//     });

//     // SCORING CURVE:
//     // 40% coverage = 100% Score.
//     const coverageRatio = hits / needs.length;
//     let score = coverageRatio * 2.5; 

//     return Math.min(Math.round(score * 100), 100);
//   },

//   /**
//    * 3. Master Function
//    */
//   getFullSyncProfile(userA, userB) {
//     const resonance = this.calculateResonance(userA, userB);
//     const harmony = this.calculateHarmony(userA, userB);
    
//     // Overall Score
//     const overall = Math.round((resonance * 0.4) + (harmony * 0.6));

//     return {
//       resonance: resonance, // "Vibe Match"
//       harmony: harmony,     // "Growth Match"
//       overall: overall      // "Sync Score"
//     };
//   }
// };

// module.exports = SyncScoreCalculator;