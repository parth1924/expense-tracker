package com.expense.tracker.service;

import com.expense.tracker.dto.ExpenseRequest;
import com.expense.tracker.entity.Expense;
import com.expense.tracker.entity.User;
import com.expense.tracker.repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ExpenseService {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private UserService userService;

    @Transactional
    public Expense createExpense(ExpenseRequest expenseRequest, Long userId) {
        User user = userService.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Expense expense = new Expense(
                expenseRequest.getTitle(),
                expenseRequest.getDescription(),
                expenseRequest.getAmount(),
                expenseRequest.getCategory(),
                expenseRequest.getExpenseDate(),
                user
        );

        Expense savedExpense = expenseRepository.save(expense);
        System.out.println("Created expense with ID: " + savedExpense.getId()); // Debug log
        return savedExpense;
    }

    @Transactional(readOnly = true)
    public List<Expense> getUserExpenses(Long userId) {
        System.out.println("Fetching expenses for user ID: " + userId); // Debug log
        List<Expense> expenses = expenseRepository.findByUserIdOrderByExpenseDateDesc(userId);
        System.out.println("Found " + expenses.size() + " expenses"); // Debug log
        return expenses;
    }

    @Transactional(readOnly = true)
    public List<Expense> getUserExpensesByDateRange(Long userId, LocalDate startDate, LocalDate endDate) {
        return expenseRepository.findByUserIdAndDateRange(userId, startDate, endDate);
    }

    @Transactional(readOnly = true)
    public List<Expense> getUserExpensesByCategory(Long userId, String category) {
        return expenseRepository.findByUserIdAndCategory(userId, category);
    }

    @Transactional(readOnly = true)
    public Optional<Expense> getExpenseById(Long expenseId, Long userId) {
        Optional<Expense> expense = expenseRepository.findById(expenseId);
        if (expense.isPresent() && expense.get().getUser().getId().equals(userId)) {
            return expense;
        }
        return Optional.empty();
    }

    @Transactional
    public Expense updateExpense(Long expenseId, ExpenseRequest expenseRequest, Long userId) {
        Expense expense = getExpenseById(expenseId, userId)
                .orElseThrow(() -> new RuntimeException("Expense not found or access denied"));

        expense.setTitle(expenseRequest.getTitle());
        expense.setDescription(expenseRequest.getDescription());
        expense.setAmount(expenseRequest.getAmount());
        expense.setCategory(expenseRequest.getCategory());
        expense.setExpenseDate(expenseRequest.getExpenseDate());

        Expense updatedExpense = expenseRepository.save(expense);
        System.out.println("Updated expense with ID: " + updatedExpense.getId()); // Debug log
        return updatedExpense;
    }

    @Transactional
    public void deleteExpense(Long expenseId, Long userId) {
        System.out.println("Attempting to delete expense ID: " + expenseId + " for user: " + userId); // Debug log

        // Use the custom repository method for proper deletion
        int deletedCount = expenseRepository.deleteByIdAndUserId(expenseId, userId);

        if (deletedCount == 0) {
            throw new RuntimeException("Expense not found or access denied");
        }

        System.out.println("Successfully deleted expense ID: " + expenseId + " (deleted count: " + deletedCount + ")");
    }
}