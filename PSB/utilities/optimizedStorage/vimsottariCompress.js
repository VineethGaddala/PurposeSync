const getThreeChapterTimeline = (originalJson) => {
  const rawData = JSON.parse(originalJson.output);
  const today = new Date();
  
  // 1. Define the standard Vedic Sequence to ensure correct ordering
  // (The keys in your JSON might not be sorted by date, so we sort them)
  const sortedMahadashas = Object.keys(rawData).sort((a, b) => {
    // Get the start time of the first sub-period to compare
    const startA = new Date(Object.values(rawData[a])[0].start_time);
    const startB = new Date(Object.values(rawData[b])[0].start_time);
    return startA - startB;
  });

  // 2. Find the Current Mahadasha Index
  let currentIndex = -1;
  
  for (let i = 0; i < sortedMahadashas.length; i++) {
    const lord = sortedMahadashas[i];
    const subPeriods = Object.values(rawData[lord]);
    
    // Check start of first sub-period and end of last sub-period
    const cycleStart = new Date(subPeriods[0].start_time);
    const cycleEnd = new Date(subPeriods[subPeriods.length - 1].end_time);
    
    if (today >= cycleStart && today < cycleEnd) {
      currentIndex = i;
      break;
    }
  }
  // 3. Helper function to format a single cycle
  const formatCycle = (lordName, isCurrent = false) => {
    if (!lordName || !rawData[lordName]) return null; // Handle edge case (no past or no future)
    
    const periods = rawData[lordName];
    const timeline = Object.entries(periods).map(([subLord, dates]) => {
      
      return {
        sub: subLord,
        start: dates.start_time.slice(0, 7), // YYYY-MM
        end: dates.end_time.slice(0, 7),           // Only add status for current cycle
      };
    });

    return {
      lord: lordName,
      timeline: timeline
    };
  };

  // 4. Construct the Output
  return {
    maha_dasha_1: formatCycle(sortedMahadashas[currentIndex - 1]),
    maha_dasha_2: formatCycle(sortedMahadashas[currentIndex], true),
    maha_dasha_3: formatCycle(sortedMahadashas[currentIndex + 1])
  };
};



module.exports = { getThreeChapterTimeline };


