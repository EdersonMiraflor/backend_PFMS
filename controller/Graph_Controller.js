const DisplayGraph = require('../model/Graph_Model');

// Model function to insert a new expense into the database
async function displayGraph(req, res) {
 
 const result = await DisplayGraph.displayGraph(Number(income_report), Number(expense_report), Number(saving_report), req.user.id);
  
 if (!result.success) {
      return res.status(500).json({ error: result.error });
    }
}

module.exports = {
  displayGraph,
};