/**
 * PurposeSync: SyncScore Algorithm 3.0 (Categorical Edition)
 * Optimized for the 40-tag Standardized Corpus.
 */

const { get } = require("../../routes/tagsRoute");

const ANTIDOTE_MATRIX = {
    // --- ORIGINAL 8 TAGS ---
    "impulsive": ["finisher", "anchor", "architect", "resilient"],
    "rigid": ["pivoter", "improviser", "disruptor", "diplomatic"],
    "detached": ["collaborator", "charismatic", "empath", "supporter"],
    "volatile": ["anchor", "resilient", "principled", "silent"],
    "dominant": ["supporter", "diplomatic", "empath", "listener"],
    "procrastinator": ["executor", "finisher", "strategist", "direct"],
    "wanderer": ["architect", "strategist", "visionary", "analyst"],
    "pretentious": ["principled", "analyst", "direct", "inquisitor"],
    "anxious": ["anchor", "resilient", "supporter", "mentor"], 
    "calculating": ["principled", "visionary", "direct", "empath"], 
    "aggressive": ["diplomatic", "supporter", "silent", "empath"], 
    "escapist": ["executor", "finisher", "practitioner", "anchor"], 
    "opinionated": ["listener", "observer", "diplomatic", "inquisitor"], 
    "secretive": ["direct", "collaborator", "promoter", "charismatic"], 
    "indecisive": ["executor", "visionary", "strategist", "direct"], 
    "competitive": ["collaborator", "empath", "supporter", "diplomatic"] 
};

// Pre-normalize for speed
const NORMALIZED_ANTIDOTES = Object.fromEntries(
    Object.entries(ANTIDOTE_MATRIX).map(([key, value]) => [
        key.toLowerCase(), 
        value.map(v => v.toLowerCase())
    ])
);

const CATEGORIES = ["work_tags", "learning_tags", "strength_tags", "communication_tags"];


const SyncScoreCalculator = {
    
    _norm: (str) => str.toLowerCase().trim(),

    /**
     * 1. RESONANCE (30%)
     * No changes needed here; it already uses average profile size.
     */
    calculateResonance(userA, userB) {

        const getPositiveTags = (user) => CATEGORIES.flatMap(cat => user[cat] || []).map(this._norm);
        const tagsA = getPositiveTags(userA);
        const tagsB = getPositiveTags(userB);

        if (tagsA.length === 0 || tagsB.length === 0) return 0;

        const intersection = tagsA.filter(tag => tagsB.includes(tag)).length;
        const rawResonance = (intersection / 8) * 100; 

        return Math.min(rawResonance * 2.0, 100);
    },

    /**
     * 2. SYNERGY (50%)
     * Updated to handle variable weakness counts (1 or 2).
     */
    calculateSynergy(userA, userB) {
        const getWeaknesses = (user) => (user.weakness_tags || []).map(this._norm);
        const getAllPositive = (user) => CATEGORIES.flatMap(cat => user[cat] || []).map(this._norm);

        const checkAntidote = (problems, cures) => {
            // If the user has NO weaknesses, synergy is technically 100% or 80% (no problems to fix)
            if (problems.length === 0) return 80; 
            
            let hits = 0;
            problems.forEach(p => {
                const required = NORMALIZED_ANTIDOTES[p] || [];
                if (cures.some(c => required.includes(c))) hits++;
            });

            // Dynamic Denominator: hits / actual number of weaknesses
            return (hits / problems.length) * 100;
        };

        // console.log("weaknesses A:", getWeaknesses(userA));
        // console.log("Weaknesses B:", getWeaknesses(userB));

        const synergyAtoB = checkAntidote(getWeaknesses(userA), getAllPositive(userB));
        const synergyBtoA = checkAntidote(getWeaknesses(userB), getAllPositive(userA));

        return (synergyAtoB + synergyBtoA) / 2;
    },

    /**
     * 3. FRICTION (-20%)
     * Updated: If both have 1 weakness and they clash, Friction is 100%.
     */
    calculateFriction(userA, userB) {
        const wA = (userA.weakness_tags || []).map(this._norm);
        const wB = (userB.weakness_tags || []).map(this._norm);

        if (wA.length === 0 || wB.length === 0) return 0;

        const clashes = wA.filter(tag => wB.includes(tag)).length;
        
        // Denominator is the maximum possible number of clashes
        const maxPossibleClashes = Math.max(wA.length, wB.length);
        
        return (clashes / maxPossibleClashes) * 100; 
    },

    /**
     * MASTER FUNCTION
     */
    getSyncScore(userA, userB) {
        const resonance = this.calculateResonance(userA, userB);
        const synergy = this.calculateSynergy(userA, userB);
        const friction = this.calculateFriction(userA, userB);

        // Weighted Formula
        let overall = 40 + (synergy * 0.4) + (resonance * 0.3) - (friction * 0.2);

        overall = Math.max(10, Math.min(Math.round(overall), 99));

        const finalTags = {
            overall_sync_score: overall,
            pillars: {
                resonance: Math.round(resonance),
                synergy: Math.round(synergy),
                friction: Math.round(friction)
            }
        };

        console.log("Final Sync Score:", JSON.stringify(finalTags, null, 2));

        return finalTags;
    }
};


module.exports = SyncScoreCalculator;