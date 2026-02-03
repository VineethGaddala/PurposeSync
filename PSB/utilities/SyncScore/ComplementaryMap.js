const REMEDY_MAP = {
  // =================================================================
  // PART 1: The Antidotes (Strength fixes Weakness)
  // Logic: User A has Weakness X -> Needs User B with Strength Y
  // =================================================================
  
  // --- Execution Weaknesses ---
  "Procrastinator": ["Disciplined", "Action-Oriented", "Rapid Executor", "Goal-Oriented", "Decisive"],
  "Perfectionist": ["Rapid Executor", "Decisive", "Flow State Worker", "Pragmatic", "Action-Oriented"],
  "Disorganized": ["Methodical Planner", "Process-Driven", "Detail-Oriented", "Sequential Step-by-Step"],
  "Micromanager": ["Autonomous Soloist", "Trusting", "Big Picture Thinker", "Empathetic"],
  "Risk-Averse": ["Courageous", "Entrepreneurial", "Rebel Disruptor", "Crisis Manager", "Bold"],
  "Impulsive": ["Methodical Planner", "Strategic", "Patient", "Deliberate", "Process-Driven"],
  "Burnout Prone": ["Steady Marathoner", "Stability-Seeker", "Balanced", "Vital"],
  "Scattered Focus": ["Goal-Oriented", "Disciplined", "Single-Minded", "Deep Diver Specialist"],
  "Decision Hesitation": ["Commanding Leader", "Decisive", "Intuitive", "Bold", "Rapid Executor"],

  // --- Emotional/Internal Weaknesses ---
  "Overthinker": ["Intuitive Processing", "Decisive", "Action-Oriented", "Flow State Worker"],
  "Self-Doubt": ["Confident", "Charismatic", "Self-Assured", "Commanding Leader"],
  "Sensitive to Criticism": ["Resilient", "Thick-Skinned", "Confident", "Objective"],
  "Mood Fluctuations": ["Steady Marathoner", "Stability-Seeker", "Reliable Anchor", "Grounded"],
  "Stubborn": ["Adaptable", "Open-Minded", "Flexible", "Diplomatic", "Collaborative Team-Player"],
  "Pessimistic": ["Optimistic", "Visionary Strategist", "Inspiring", "Hopeful", "Passion-Driven"],
  "Optimism Fluctuations": ["Steady Marathoner", "Consistent", "Grounded", "Reliable"],

  // --- Social Weaknesses ---
  "Conflict Avoidant": ["Diplomatic", "Courageous", "Assertive", "Direct", "Crisis Manager"],
  "Blunt": ["Diplomatic", "Empathetic", "Polite", "Tactful", "People-Focused"],
  "Introverted Recluse": ["Sociable", "Networker", "Communicative", "Social Learner", "Collaborative Team-Player"],
  "Dominating": ["Collaborative Team-Player", "Empathetic", "Listener", "Service-Oriented"],
  "People Pleaser": ["Independent Action", "Assertive", "Boundary Setter", "Autonomous Soloist"],
  "Lack of Flexibility": ["Adaptable", "Versatile", "Creative Improviser", "Flow State Worker"],

// =================================================================
  // PART 2: The Yin-Yang Pairs (Work & Learning Style Balancing)
  // Logic: User A is Type X -> Needs User B who is Type Y (Opposite but helpful)
  // =================================================================

  // --- WORK SEGMENT 1: The Engine (Speed & Consistency) ---
  "Rapid Executor": ["Detail Architect", "Process Master", "Steady Anchor", "Deep Specialist"],
  "Steady Anchor": ["Rapid Executor", "Burst Sprinter", "Crisis Manager", "Innovative", "Creative Improviser"],
  "Burst Sprinter": ["Steady Anchor", "Process Master", "Detail Architect", "Methodical"],
  "Flow State Worker": ["Steady Anchor", "Process Master", "Detail Architect", "Step-by-Step"],

  // --- WORK SEGMENT 2: The Role (Authority) ---
  "Commanding Leader": ["Service-Oriented", "Collaborative Partner", "Detail Architect", "Steady Anchor"],
  "Autonomous Soloist": ["Collaborative Partner", "Group Learner", "Networker", "Community & Connection"],
  "Collaborative Partner": ["Autonomous Soloist", "Commanding Leader", "Decisive", "Independent Action"],
  "Service-Oriented": ["Commanding Leader", "Big Picture Thinker", "Goal-Oriented", "Decisive"],
  "Rebel Disruptor": ["Steady Anchor", "Process Master", "Diplomatic", "Stability-Seeker"],

  // --- WORK SEGMENT 3: The Focus (Perspective) ---
  "Big Picture Thinker": ["Detail Architect", "Process Master", "Step-by-Step", "Deep Specialist"],
  "Detail Architect": ["Big Picture Thinker", "Visionary Strategist", "Creative Improviser", "Conceptual Abstract"],
  "Process Master": ["Creative Improviser", "Rebel Disruptor", "Flow State Worker", "Big Picture Thinker"],
  "Crisis Manager": ["Long-Term Strategist", "Steady Anchor", "Stability-Seeker", "Process Master"],
  "Creative Improviser": ["Process Master", "Steady Anchor", "Detail Architect", "Step-by-Step"],

  // --- WORK SEGMENT 4: The Drive (Motivation) ---
  "Goal-Oriented": ["People-Focused", "Empathetic", "Flow State Worker", "Group Learner"],
  "Passion-Driven": ["Process Master", "Steady Anchor", "Stability-Seeker", "Discipline"],
  "People-Focused": ["Goal-Oriented", "Rapid Executor", "Decisive", "Task-Focused"],
  "Stability-Seeker": ["Risk Taker", "Entrepreneurial", "Rebel Disruptor", "Change Maker"],
  "Impact-Driven": ["Detail Architect", "Process Master", "Steady Anchor", "Execution Focused"],


  // --- LEARNING SEGMENT 1: The Input (Senses) ---
  "Visual Learner": ["Text-Based Learner", "Auditory Learner"], 
  "Auditory Learner": ["Visual Learner", "Text-Based Learner"],
  "Kinesthetic Doer": ["Conceptual Abstract", "Big Picture Thinker", "Text-Based Learner"],
  "Text-Based Learner": ["Visual Learner", "Kinesthetic Doer", "Multi-Sensory"],

  // --- LEARNING SEGMENT 2: The Process (Digestion) ---
  "Analytical Logic": ["Intuitive Absorption", "Creative Improviser", "Flow State Worker"],
  "Intuitive Absorption": ["Analytical Logic", "Data Driven", "Steady Anchor"],
  "Conceptual Abstract": ["Step-by-Step", "Detail Architect", "Practical Application"],
  "Step-by-Step": ["Conceptual Abstract", "Big Picture Thinker", "Non-Linear/Associative"],

  // --- LEARNING SEGMENT 3: The Scope (Breadth vs Depth) ---
  "Deep Specialist": ["Variety Generalist", "Big Picture Thinker", "Multi-Tasker"],
  "Variety Generalist": ["Deep Specialist", "Focus Master", "Detail Architect"],
  "Systemic Connector": ["Detail Architect", "Action-Oriented", "Rapid Executor"],
  "Skill Stacker": ["Deep Specialist", "Mastery Focused", "Single-Minded"],

  // --- LEARNING SEGMENT 4: The Setting (Environment) ---
  "Solitary Scholar": ["Group Learner", "Collaborative Partner", "Networker"],
  "Group Learner": ["Solitary Scholar", "Independent Action", "Deep Specialist"],
  "Mentorship Seeker": ["Commanding Leader", "Experienced Guide", "Teacher"],
  "Self-Taught Experimenter": ["Steady Anchor", "Mentorship Seeker", "Formal Learner"]
};

module.exports = REMEDY_MAP;