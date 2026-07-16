const express = require("express");
const FinanceManagement = require("../models/financemanagement");
const verifyToken = require("../middleware/auth");
const router = express.Router();
require("dotenv").config();

// OpenAI API
const OpenAI = require("openai");
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// --- DASHBOARD DATA ---
router.get("/dashboard-data", verifyToken, async (req, res) => {
  try {
    const financeData = await FinanceManagement.findOne({ userId: req.user.id });

    if (!financeData) {
      return res.json({
        isNewUser: true,
        message: "Please set up your monthly income to get started",
      });
    }

    const categories = [
      "Food",
      "Transportation",
      "Entertainment",
      "Healthcare",
      "Shopping",
      "Bills",
      "Education",
      "Travel",
      "Other",
    ];
    const categoryExpenses = {};

    categories.forEach((cat) => {
      categoryExpenses[cat] = financeData.expenses
        .filter((exp) => exp.category === cat)
        .reduce((total, exp) => total + exp.amount, 0);
    });

    const dashboardStats = {
      isNewUser: false,
      totalBalance: financeData.currentBalance,
      monthlyIncome: financeData.monthlyIncome,
      monthlyExpenses: financeData.totalExpenses,
      savingsGoal: financeData.savingsPercentage,
      remainingBalance: financeData.remainingBalance,
      recentExpenses: financeData.expenses
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5),
      monthlyBudget: financeData.monthlyBudget || 0,
      categoryExpenses,
    };

    res.json(dashboardStats);
  } catch (err) {
    console.error("Dashboard data error:", err);
    res.status(500).json({ message: "Failed to fetch dashboard data", error: err.message });
  }
});

// --- SET MONTHLY INCOME ---
router.post("/setup-income", verifyToken, async (req, res) => {
  try {
    const { monthlyIncome, savingsGoal = 0 } = req.body;

    if (!monthlyIncome || monthlyIncome <= 0) {
      return res.status(400).json({ message: "Valid monthly income is required" });
    }

    let financeData = await FinanceManagement.findOne({ userId: req.user.id });

    if (financeData) {
      financeData.monthlyIncome = monthlyIncome;
      financeData.savingsGoal = savingsGoal;
      financeData.currentBalance = monthlyIncome - financeData.totalExpenses;
    } else {
      financeData = new FinanceManagement({
        userId: req.user.id,
        monthlyIncome,
        savingsGoal,
        currentBalance: monthlyIncome,
        expenses: [],
        monthlyBudget: 0,
      });
    }

    await financeData.save();

    res.json({
      message: "Monthly income set successfully",
      data: {
        monthlyIncome: financeData.monthlyIncome,
        savingsGoal: financeData.savingsGoal,
        currentBalance: financeData.currentBalance,
      },
    });
  } catch (err) {
    console.error("Setup income error:", err);
    res.status(500).json({ message: "Failed to set monthly income", error: err.message });
  }
});

// --- ADD EXPENSE ---
router.post("/add-expense", verifyToken, async (req, res) => {
  try {
    const { description, amount, category } = req.body;

    if (!description || !amount || !category) {
      return res.status(400).json({ message: "Description, amount, and category are required" });
    }

    if (amount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    const financeData = await FinanceManagement.findOne({ userId: req.user.id });
    if (!financeData) return res.status(404).json({ message: "Please set up your monthly income first" });

    const newExpense = financeData.expenses.create({
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      date: new Date()
    });

    financeData.expenses.push(newExpense);
    financeData.currentBalance = financeData.monthlyIncome - financeData.totalExpenses;

    await financeData.save();

    res.status(201).json({
      message: "Expense added successfully",
      expense: newExpense,
      currentBalance: financeData.currentBalance,
      totalExpenses: financeData.totalExpenses,
    });
  } catch (err) {
    console.error("Add expense error:", err);
    res.status(500).json({ message: "Failed to add expense", error: err.message });
  }
});

// --- DELETE EXPENSE ---
router.delete("/expense/:expenseId", verifyToken, async (req, res) => {
  try {
    const { expenseId } = req.params;

    const financeData = await FinanceManagement.findOne({ userId: req.user.id });
    if (!financeData) return res.status(404).json({ message: "Finance data not found" });

    const index = financeData.expenses.findIndex((e) => e._id.toString() === expenseId);
    if (index === -1) return res.status(404).json({ message: "Expense not found" });

    financeData.expenses.splice(index, 1);
    financeData.currentBalance = financeData.monthlyIncome - financeData.totalExpenses;

    await financeData.save();

    res.json({ message: "Expense deleted successfully", currentBalance: financeData.currentBalance, totalExpenses: financeData.totalExpenses });
  } catch (err) {
    console.error("Delete expense error:", err);
    res.status(500).json({ message: "Failed to delete expense", error: err.message });
  }
});

// --- SET MONTHLY BUDGET ---
router.post("/set-budget", verifyToken, async (req, res) => {
  try {
    const { monthlyBudget } = req.body;
    if (monthlyBudget === undefined || monthlyBudget < 0) return res.status(400).json({ message: "Valid monthly budget is required" });

    const financeData = await FinanceManagement.findOne({ userId: req.user.id });
    if (!financeData) return res.status(404).json({ message: "Please set up your monthly income first" });

    financeData.monthlyBudget = monthlyBudget;
    await financeData.save();

    res.json({ message: "Monthly budget set successfully", monthlyBudget });
  } catch (err) {
    console.error("Set budget error:", err);
    res.status(500).json({ message: "Failed to set budget", error: err.message });
  }
});

// --- AI INVESTMENT CHAT USING OPENAI ---
router.post("/investment-chat", verifyToken, async (req, res) => {
    try {
      const { query } = req.body;
      if (!query) return res.status(400).json({ reply: "Please ask a question." });
  
      const financeData = await FinanceManagement.findOne({ userId: req.user.id });
      if (!financeData)
        return res.status(404).json({ reply: "No financial data found. Please set your income first." });
  
      const expenseList = financeData.expenses
        .map((e) => `${e.category}: ₹${e.amount}`)
        .join(", ") || "No expenses yet";
  
      const prompt = `
  You are a helpful, beginner-friendly financial advisor. Use the user's financial data below to give safe, relevant investment advice.
  User's Financial Snapshot (All values in Indian Rupees - ₹):
  - Monthly Income: ₹${financeData.monthlyIncome}
  - Remaining Balance: ₹${financeData.remainingBalance}
  - Total Expenses: ₹${financeData.totalExpenses}
  - Recent Expenses: ${expenseList}
  
  Based on this data, answer the following user question with specific, safe investment recommendations.
  User Query: "${query}"
  `;
  
      // ✅ Correct method for OpenAI SDK v4+
      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 500
      });
  
      const reply = response.choices?.[0]?.message?.content || "Sorry, I couldn't generate a recommendation.";
      res.json({ reply });
  
    } catch (err) {
      console.error("Investment chat error:", err);
      res.status(500).json({ reply: "Failed to generate recommendation due to an internal server error." });
    }
  });
// --- FINANCIAL REPORTS ---
router.get("/reports", verifyToken, async (req, res) => {
  try {
    const financeData = await FinanceManagement.findOne({ userId: req.user.id });
    if (!financeData) return res.json({ message: "No financial data found" });

    const categories = [
      "Food",
      "Transportation",
      "Entertainment",
      "Healthcare",
      "Shopping",
      "Bills",
      "Education",
      "Travel",
      "Other",
    ];
    const categoryExpenses = {};
    categories.forEach((cat) => {
      categoryExpenses[cat] = financeData.expenses
        .filter((e) => e.category === cat)
        .reduce((total, e) => total + e.amount, 0);
    });

    const monthlyTrend = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth();

      const monthExpenses = financeData.expenses
        .filter((e) => {
          const expenseDate = new Date(e.date);
          return expenseDate.getFullYear() === year && expenseDate.getMonth() === month;
        })
        .reduce((sum, e) => sum + e.amount, 0);

      monthlyTrend.push({
        month: date.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
        expenses: monthExpenses,
        income: financeData.monthlyIncome,
      });
    }

    res.json({
      totalIncome: financeData.monthlyIncome,
      totalExpenses: financeData.totalExpenses,
      remainingBalance: financeData.remainingBalance,
      savingsPercentage: financeData.savingsPercentage,
      categoryExpenses,
      monthlyTrend,
      monthlyBudget: financeData.monthlyBudget || 0,
    });
  } catch (err) {
    console.error("Reports error:", err);
    res.status(500).json({ message: "Failed to generate reports", error: err.message });
  }
});

module.exports = router;
