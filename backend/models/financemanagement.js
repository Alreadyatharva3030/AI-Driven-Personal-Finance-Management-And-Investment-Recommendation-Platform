const mongoose = require("mongoose");

const financeManagementSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users",
    required: true,
    index: true
  },
  monthlyIncome: {
    type: Number,
    required: true,
    min: 0
  },
  expenses: [{
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    category: {
      type: String,
      required: true,
      enum: ['Food', 'Transportation', 'Entertainment', 'Healthcare', 'Shopping', 'Bills', 'Education', 'Travel', 'Other']
    },
    date: {
      type: Date,
      default: Date.now
    }
  }],
  savingsGoal: {
    type: Number,
    default: 0,
    min: 0
  },
  budgetLimits: {
    Food: { type: Number, default: 0 },
    Transportation: { type: Number, default: 0 },
    Entertainment: { type: Number, default: 0 },
    Healthcare: { type: Number, default: 0 },
    Shopping: { type: Number, default: 0 },
    Bills: { type: Number, default: 0 },
    Education: { type: Number, default: 0 },
    Travel: { type: Number, default: 0 },
    Other: { type: Number, default: 0 }
  },
  currentBalance: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for total expenses
financeManagementSchema.virtual('totalExpenses').get(function() {
  return this.expenses.reduce((total, expense) => total + expense.amount, 0);
});

// Virtual for remaining balance
financeManagementSchema.virtual('remainingBalance').get(function() {
  return this.monthlyIncome - this.totalExpenses;
});

// Virtual for savings percentage
financeManagementSchema.virtual('savingsPercentage').get(function() {
  if (this.savingsGoal === 0) return 0;
  const saved = Math.max(0, this.remainingBalance);
  return Math.min(100, (saved / this.savingsGoal) * 100);
});

// Index for efficient user queries
financeManagementSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("financemanagement", financeManagementSchema);
