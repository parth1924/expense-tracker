package com.expense.tracker.controller;

import com.expense.tracker.dto.ExpenseRequest;
import com.expense.tracker.entity.Expense;
import com.expense.tracker.service.ExpenseService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class ExpenseController {

    @Autowired
    private ExpenseService expenseService;

    @PostMapping
    public ResponseEntity<?> createExpense(@Valid @RequestBody ExpenseRequest expenseRequest,
                                           Authentication authentication) {
        try {
            Long userId = (Long) authentication.getPrincipal();
            System.out.println("Creating expense for user: " + userId); // Debug log
            Expense expense = expenseService.createExpense(expenseRequest, userId);
            return ResponseEntity.ok(expense);
        } catch (RuntimeException e) {
            System.err.println("Error creating expense: " + e.getMessage());
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        } catch (Exception e) {
            System.err.println("Unexpected error: " + e.getMessage());
            return ResponseEntity.status(500).body("Server error occurred");
        }
    }

    @GetMapping
    public ResponseEntity<?> getUserExpenses(Authentication authentication) {
        try {
            Long userId = (Long) authentication.getPrincipal();
            System.out.println("Fetching expenses for user: " + userId); // Debug log
            List<Expense> expenses = expenseService.getUserExpenses(userId);
            return ResponseEntity.ok(expenses);
        } catch (Exception e) {
            System.err.println("Error fetching expenses: " + e.getMessage());
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    @GetMapping("/filter")
    public ResponseEntity<List<Expense>> getUserExpensesByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        List<Expense> expenses = expenseService.getUserExpensesByDateRange(userId, startDate, endDate);
        return ResponseEntity.ok(expenses);
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<Expense>> getUserExpensesByCategory(
            @PathVariable String category, Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        List<Expense> expenses = expenseService.getUserExpensesByCategory(userId, category);
        return ResponseEntity.ok(expenses);
    }

    @GetMapping("/{expenseId}")
    public ResponseEntity<?> getExpenseById(@PathVariable Long expenseId, Authentication authentication) {
        try {
            Long userId = (Long) authentication.getPrincipal();
            Expense expense = expenseService.getExpenseById(expenseId, userId)
                    .orElseThrow(() -> new RuntimeException("Expense not found"));
            return ResponseEntity.ok(expense);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    @PutMapping("/{expenseId}")
    public ResponseEntity<?> updateExpense(@PathVariable Long expenseId,
                                           @Valid @RequestBody ExpenseRequest expenseRequest,
                                           Authentication authentication) {
        try {
            Long userId = (Long) authentication.getPrincipal();
            Expense updatedExpense = expenseService.updateExpense(expenseId, expenseRequest, userId);
            return ResponseEntity.ok(updatedExpense);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    @DeleteMapping("/{expenseId}")
    public ResponseEntity<?> deleteExpense(@PathVariable Long expenseId, Authentication authentication) {
        try {
            Long userId = (Long) authentication.getPrincipal();
            expenseService.deleteExpense(expenseId, userId);
            return ResponseEntity.ok().body("Expense deleted successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    // Test endpoint
    @GetMapping("/test")
    public ResponseEntity<String> test(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok("Expense API working for user: " + userId);
    }

    // Debug endpoint to check expense count
    @GetMapping("/count")
    public ResponseEntity<?> getExpenseCount(Authentication authentication) {
        try {
            Long userId = (Long) authentication.getPrincipal();
            List<Expense> expenses = expenseService.getUserExpenses(userId);
            return ResponseEntity.ok().body("User " + userId + " has " + expenses.size() + " expenses");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}