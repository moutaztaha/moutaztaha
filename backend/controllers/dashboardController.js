import ItemModel from '../models/ItemModel.js';

export const getDashboardStats = async (req, res) => {
  try {
    const items = await ItemModel.findAll();

    // 1. Bar Chart Data (Quantity per Item - Top 10)
    const sortedItemsByQuantity = [...items].sort((a, b) => b.quantity - a.quantity);
    const topN = 10;
    const topItems = sortedItemsByQuantity.slice(0, topN);

    const barChartData = {
      labels: topItems.map(item => item.name),
      datasets: [
        {
          label: 'Quantity',
          data: topItems.map(item => item.quantity),
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 1,
        },
      ],
    };

    // 2. Doughnut Chart Data (Stock Status)
    let understocked = 0;
    let overstocked = 0;
    let normal = 0;
    let noMinMaxSet = 0;

    items.forEach(item => {
      const { quantity, min_stock, max_stock } = item;
      if (min_stock === 0 && max_stock === 0) {
        noMinMaxSet++;
      } else if (quantity < min_stock) {
        understocked++;
      } else if (max_stock > 0 && quantity > max_stock) {
        overstocked++;
      } else { // min_stock <= quantity <= max_stock (or max_stock is 0 but min_stock is not)
        normal++;
      }
    });

    const doughnutChartData = {
      labels: ['Normal', 'Understocked', 'Overstocked', 'No Min/Max Set'],
      datasets: [
        {
          label: 'Stock Status',
          data: [normal, understocked, overstocked, noMinMaxSet],
          backgroundColor: [
            'rgba(75, 192, 192, 0.6)', // Normal
            'rgba(255, 206, 86, 0.6)', // Understocked
            'rgba(255, 99, 132, 0.6)',  // Overstocked
            'rgba(153, 102, 255, 0.6)', // No Min/Max Set
          ],
          borderColor: [
            'rgba(75, 192, 192, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(255, 99, 132, 1)',
            'rgba(153, 102, 255, 1)',
          ],
          borderWidth: 1,
        },
      ],
    };

    res.status(200).json({
      barChartData,
      doughnutChartData,
      totalItems: items.length,
    });

  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Server error while fetching dashboard statistics.' });
  }
};
