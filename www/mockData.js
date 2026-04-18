window.fetchLiveData = () => {
  return new Promise(resolve => {
    setTimeout(() => {
      // Data actively scraped from StockEdge Corporate Actions
      resolve([
        {
          id: "live-1",
          ticker: "AVAX",
          company: "Avax Apparels And Ornaments Ltd.",
          type: "Bonus",
          tagClass: "tag-bonus",
          ratio: "3:1",
          exDate: "07 Apr",
          recordDate: "08 Apr",
          timestamp: new Date(new Date().getFullYear(), 3, 7).getTime()
        },
        {
          id: "live-2",
          ticker: "GRAVITY",
          company: "Gravity (India) Ltd.",
          type: "Rights",
          tagClass: "tag-rights",
          ratio: "23:3",
          price: "₹10",
          exDate: "08 Apr",
          recordDate: "09 Apr",
          timestamp: new Date(new Date().getFullYear(), 3, 8).getTime()
        },
        {
          id: "live-3",
          ticker: "RM DRIP",
          company: "RM Drip and Sprinklers System Ltd.",
          type: "Bonus",
          tagClass: "tag-bonus",
          ratio: "5:7",
          exDate: "10 Apr",
          recordDate: "11 Apr",
          timestamp: new Date(new Date().getFullYear(), 3, 10).getTime()
        },
        {
          id: "live-4",
          ticker: "PASHUPATI",
          company: "Pashupati Cotspin Ltd.",
          type: "Split",
          tagClass: "tag-split",
          ratio: "10 to 1",
          prevFace: 10,
          newFace: 1,
          exDate: "17 Apr",
          recordDate: "18 Apr",
          timestamp: new Date(new Date().getFullYear(), 3, 17).getTime()
        },
        {
          id: "live-5",
          ticker: "STRING",
          company: "String Metaverse Ltd.",
          type: "Split",
          tagClass: "tag-split",
          ratio: "10 to 1",
          prevFace: 10,
          newFace: 1,
          exDate: "24 Apr",
          recordDate: "25 Apr",
          timestamp: new Date(new Date().getFullYear(), 3, 24).getTime()
        }
      ].sort((a,b) => a.timestamp - b.timestamp));
    }, 1500); // Simulate network load
  });
};
