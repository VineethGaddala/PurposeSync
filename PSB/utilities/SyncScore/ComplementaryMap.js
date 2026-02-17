const REMEDY_MAP = {
  // =================================================================
  // PART 1: WEAKNESSES (The "Antidotes")
  // Logic: User has Weakness X -> Needs Partner with Strength Y
  // =================================================================

  // --- From 'finalWeaknesses' Logic ---
  "Structure-Averse": ["System Architect", "Disciplined", "Methodical Planner", "Structured Step-by-Step"],
  "Prone to Anxiety": ["Steady Anchor", "Resilient", "Stoic", "Grounded"],
  "Inconsistent Focus": ["Goal-Oriented", "Disciplined", "Focus Master", "Deep Diver"],
  "Skeptical of Optimism": ["Visionary Planner", "Optimistic", "Big Picture Thinker", "Inspiring"],
  "Over-Extending": ["Steady Anchor", "Practical Applier", "Boundary Setter", "Realist"],
  
  "Ego Sensitive": ["Diplomatic", "Empathetic", "Collaborative Partner", "Humble"],
  "Conflict-Avoidant": ["Assertive", "Commanding Leader", "Crisis Manager", "Decisive"],
  "Over-Logical": ["Empathetic", "Intuitive Creator", "Emotional Intelligence", "Human-Centric"],
  "Detail-Blind": ["Detail Architect", "Quality Controller", "System Architect", "Perfectionist"],
  "Rough Edges": ["Creative Diplomat", "Polite", "Socially Skilled", "Smooth Operator"],
  "Seeking Balance": ["Steady Anchor", "Consistent", "Reliable", "Grounded"],

  "Impatience": ["Patient", "Deliberate", "Steady Anchor", "Long-Term Strategist"],
  "Overthinking": ["Action-Oriented", "Rapid Executor", "Decisive", "Intuitive"],
  "Indulgence": ["Disciplined", "Goal-Oriented", "Ascetic", "Focus Master"],
  "Rigidity": ["Adaptive Mover", "Flexible", "Creative Improviser", "Open-Minded"],
  "Moodiness": ["Stoic", "Steady Anchor", "Consistent", "Emotional Rock"],
  
  // --- Blind Spots (Elemental Imbalances) ---
  "Practicality Gap": ["Practical Applier", "Realist", "Execution Focused", "Grounded"],
  "Emotional Detachment": ["Empathetic", "Nurturer", "People-Focused", "Intuitive"],
  "Initiative Lag": ["High-Octane Doer", "Initiator", "Rapid Executor", "Self-Starter"],
  "Adaptability Issue": ["Adaptive Mover", "Flexible", "Creative Improviser", "Versatile"],
  "Burnout / Impatience": ["Steady Anchor", "Pace Setter", "Calm", "Stability-Seeker"],
  "Analysis Paralysis": ["Decisive", "Action-Oriented", "High-Octane Doer", "Gut-Instinct"],
  "Over-Sensitivity": ["Thick-Skinned", "Objective", "Rational", "Stoic"],
  "Cynicism / Rigidity": ["Optimistic", "Visionary", "Playful", "Hopeful"],

  // =================================================================
  // PART 2: WORK STYLES (The "Yin-Yang" Pairs)
  // Logic: User is Type X -> Needs Partner Type Y (Complementary)
  // =================================================================

  // --- From 'workTags' Logic ---
  "Disciplined Strategist": ["Creative Improviser", "Visionary Planner", "People-Focused", "Innovator"],
  "High-Octane Doer": ["Steady Anchor", "Detail Architect", "Quality Controller", "Planner"],
  "System Architect": ["Creative Diplomat", "Big Picture Thinker", "User Experience", "Visionary"],
  "Rapid Processor": ["Deep Diver", "Steady Anchor", "Thoughtful", "Deliberate"],
  "Visionary Planner": ["Practical Applier", "Execution Focused", "Detail Architect", "Doer"],
  "Natural Leader": ["Collaborative Partner", "Loyal Ally", "Supporter", "Detail Specialist"],
  "Authority Challenger": ["Diplomatic", "Strategic", "Collaborative Partner", "Peacekeeper"],
  "Creative Diplomat": ["Decisive", "System Architect", "Objective", "Direct"],
  "Intuitive Creator": ["Structured Step-by-Step", "Analytical", "Logic-Driven", "Organizer"],
  
  "Steady Anchor": ["Rapid Executor", "Disruptive Innovator", "Change Maker", "Risk Taker"],
  "Rapid Executor": ["Steady Anchor", "Quality Controller", "Planner", "Deep Diver"],
  "Flow State Worker": ["Structured Step-by-Step", "Process Master", "Manager", "Timekeeper"],
  "Adaptive Mover": ["System Architect", "Consistent", "Reliable", "Planner"],
  
  "Behind-the-Scenes Strategist": ["Charismatic", "Frontman", "Public Speaker", "Salesperson"],
  "Disruptive Innovator": ["Steady Anchor", "Maintainer", "Operator", "Stabilizer"],
  "Commanding Leader": ["Loyal Ally", "Executor", "Supporter", "Team Player"],
  "Collaborative Partner": ["Independent Visionary", "Decisive", "Autonomous Soloist", "Leader"],

  // --- Nakshatra Archetypes (Work Tags) ---
  "Initiator": ["Finisher", "Maintainer", "Steady Anchor"],
  "Incubator": ["Rapid Executor", "Promoter", "Launcher"],
  "Cutter": ["Healer", "Diplomat", "Softener"],
  "Grower": ["Pruner", "Critic", "Editor"],
  "Searcher": ["Finder", "Decider", "Settler"],
  "Storm-Breaker": ["Peacemaker", "Calm Anchor", "Stabilizer"],
  "Renewer": ["Preserver", "Traditionalist", "Historian"],
  "Nurturer": ["Protector", "Warrior", "Challenger"],
  "Entangler": ["Liberator", "Simplifier", "Clarifier"],
  "Royal": ["Servant Leader", "Humble Worker", "Support"],
  "Enjoyer": ["Worker", "Disciplined", "Ascetic"],
  "Helper": ["Leader", "Visionary", "Director"],
  "Craftsman": ["Designer", "Visionary", "Seller"],
  "Architect": ["Builder", "Occupant", "User"],
  "Independent": ["Collaborator", "Partner", "Joiner"],
  "Goal-Fixer": ["Explorer", "Wanderer", "Experimenter"],
  "Loyal Ally": ["Independent Visionary", "Leader", "Commander"],
  "Elder": ["Youthful Energy", "Novice", "Student"],
  "Root-Breaker": ["Planter", "Nurturer", "Builder"],
  "Invincible": ["Humble", "Learner", "Listener"],
  "Unstoppable": ["Pauser", "Reflector", "Evaluator"],
  "Listener": ["Speaker", "Orator", "Teacher"],
  "Rhythm-Keeper": ["Melody Maker", "Soloist", "Improviser"],
  "Healer": ["Warrior", "Protector", "Defender"],
  "Visionary": ["Executor", "Doer", "Implementer"],
  "Deep Diver": ["Big Picture Thinker", "Scanner", "Generalist"],
  "Shepard": ["Explorer", "Wolf", "Hunter"],
  "Universal Adapter": ["Consistent Anchor", "Specialist", "Purist"],

  // =================================================================
  // PART 3: LEARNING STYLES (Cognitive Synergy)
  // Logic: Different inputs/processes create better team intelligence
  // =================================================================

  // --- From 'learningTags' Logic ---
  "Solitary Researcher": ["Group Learner", "Networked Connector", "Collaborator", "Presenter"],
  "Group Learner": ["Solitary Researcher", "Independent Thinker", "Deep Diver", "Analyst"],
  "Self-Taught": ["Formal Learner", "Mentorship Seeker", "Academic", "Expert"],
  
  "Auditory Learner": ["Visual Learner", "Text-Based Learner", "Reader", "Writer"],
  "Visual Learner": ["Auditory Learner", "Text-Based Learner", "Listener", "Speaker"],
  "Text-Based Learner": ["Kinesthetic Doer", "Visual Learner", "Experiential Learner", "Doer"],
  "Kinesthetic Doer": ["Text-Based Learner", "Conceptual Abstract", "Theorist", "Planner"],
  
  "Structured Step-by-Step": ["Conceptual Abstract", "Big Picture Thinker", "Intuitive", "Random Access"],
  "Conceptual Abstract": ["Structured Step-by-Step", "Practical Applier", "Detail Oriented", "Concrete"],
  "Experimental": ["Proven Process", "Traditionalist", "Conservative", "Risk-Averse"],
  
  "Deep Diver": ["Fast Absorber", "Generalist", "Scanner", "Broadcaster"],
  "Fast Absorber": ["Deep Diver", "Specialist", "Researcher", "Analyst"],
  "Practical Applier": ["Visionary Planner", "Theorist", "Philosopher", "Academic"],
  "Networked Connector": ["Solitary Researcher", "Independent Specialist", "Lone Wolf", "Expert"],

  // =================================================================
  // PART 4: STRENGTHS (The "Force Multipliers")
  // Logic: Combining these creates a "Power Couple" dynamic
  // =================================================================

  // --- From 'finalStrengths' Logic ---
  "Charismatic": ["Grounded", "Behind-the-Scenes", "Strategic", "Operator"],
  "Authoritative": ["Collaborative", "Empathetic", "Supportive", "Flexible"],
  "Decisive": ["Analytical", "Risk-Aware", "Consultative", "Thoughtful"],
  "Disciplined": ["Creative", "Innovative", "Flexible", "Spontaneous"],
  "Analytical": ["Intuitive", "Decisive", "Action-Oriented", "Big Picture"],
  "Intellectual": ["Practical", "Emotional", "Social", "Instinctive"],
  "Wise": ["Inquisitive", "Energetic", "Youthful", "Action-Oriented"],
  "Crusader": ["Peacemaker", "Diplomat", "Stabilizer", "Builder"],
  "Creative": ["Structured", "Disciplined", "Organizer", "Finisher"],
  "Artistic Structure": ["Wildly Creative", "Abstract", "Free Spirit", "Flow"],
  "Resilient": ["Sensitive", "Expressive", "Passionate", "Urgent"],
  "Tenacious": ["Adaptable", "Flexible", "Yielding", "Diplomatic"],
  "Empathetic": ["Objective", "Rational", "Decisive", "Protective"],
  "Stoic": ["Expressive", "Emotional", "Passionate", "Warm"],

  // =================================================================
  // PART 5: LIFE PHASE SYNERGY (Timing Support)
  // Logic: Supporting the current mission
  // =================================================================
  "Building Foundations": ["Visionary", "Accelerator", "Risk Taker"],
  "Rapid Growth": ["Steady Anchor", "Systems Builder", "Grounding Force"],
  "Career Peak / Action": ["Supporter", "Nurturer", "Stabilizer"],
  "Identity & Authority": ["Loyal Ally", "Advisor", "Critic"],
  "Exploration & Learning": ["Mentor", "Guide", "Expert"],
  "Creative Flow & Comfort": ["Financial Planner", "Manager", "Realist"],
  "Deep Transformation": ["Steady Anchor", "Patient Friend", "Listener"],
  "Seeking Clarity": ["Guide", "Mentor", "Directive Leader"],
  "Introspection & Healing": ["Protector", "Provider", "Cheerleader"]
};

module.exports = REMEDY_MAP;