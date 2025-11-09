export const portData = {
  docks: [
    { id: 'D-A', name: 'Dock A', length: 120, depth: 18 },
    { id: 'D-B', name: 'Dock B', length: 100, depth: 16 },
    { id: 'D-C', name: 'Dock C', length: 150, depth: 20 }
  ],
  storageAreas: [
    { code: 'SA-01', description: 'Main Yard - North', type: 'Yard',      maxCapacityTEU: 1500 },
    { code: 'SA-02', description: 'Warehouse Side',    type: 'Warehouse', maxCapacityTEU: 800  },
    { code: 'SA-03', description: 'Warehouse Side',    type: 'Warehouse', maxCapacityTEU: 200  },
    { code: 'SA-04', description: 'Aux Yard',          type: 'Yard',      maxCapacityTEU: 900  },
    { code: 'SA-05', description: 'Aux Yard',          type: 'Yard',      maxCapacityTEU: 950  },
    { code: 'SA-06', description: 'Small Warehouse',  type: 'Yard', maxCapacityTEU: 2100  },
    { code: 'SA-06', description: 'Small Warehouse',  type: 'Warehouse', maxCapacityTEU: 150  },
    { code: 'SA-07', description: 'Medium Warehouse', type: 'Warehouse', maxCapacityTEU: 500  },
    { code: 'SA-08', description: 'Large Warehouse',  type: 'Warehouse', maxCapacityTEU: 1000 },
    { code: 'SA-08', description: 'Large Warehouse',  type: 'Warehouse', maxCapacityTEU: 2000 }
  ]
};
