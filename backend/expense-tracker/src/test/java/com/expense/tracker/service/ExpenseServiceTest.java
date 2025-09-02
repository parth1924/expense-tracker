package com.expense.tracker.service;

import com.expense.tracker.dto.ExpenseRequest;
import com.expense.tracker.entity.Expense;
import com.expense.tracker.entity.User;
import com.expense.tracker.repository.ExpenseRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ExpenseServiceTest {

    @Mock
    private ExpenseRepository expenseRepository;

    @Mock
    private UserService userService;

    @InjectMocks
    private ExpenseService expenseService;

    private User testUser;
    private Expense testExpense;
    private ExpenseRequest expenseRequest;

    @BeforeEach
    void setUp() {
        testUser = new User("John", "Doe", "john@example.com", "password");
        testUser.setId(1L);

        expenseRequest = new ExpenseRequest("Groceries", "Weekly shopping",
                new BigDecimal("150.00"), "Food", LocalDate.now());

        testExpense = new Expense("Groceries", "Weekly shopping",
                new BigDecimal("150.00"), "Food", LocalDate.now(), testUser);
        testExpense.setId(1L);
    }

    @Test
    void createExpense_Success() {
        // Given
        when(userService.findById(1L)).thenReturn(Optional.of(testUser));
        when(expenseRepository.save(any(Expense.class))).thenReturn(testExpense);

        // When
        Expense createdExpense = expenseService.createExpense(expenseRequest, 1L);

        // Then
        assertNotNull(createdExpense);
        assertEquals("Groceries", createdExpense.getTitle());
        assertEquals(new BigDecimal("150.00"), createdExpense.getAmount());
        assertEquals("Food", createdExpense.getCategory());

        verify(userService).findById(1L);
        verify(expenseRepository).save(any(Expense.class));
    }

    @Test
    void createExpense_UserNotFound_ThrowsException() {
        // Given
        when(userService.findById(1L)).thenReturn(Optional.empty());

        // When & Then
        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> expenseService.createExpense(expenseRequest, 1L));

        assertEquals("User not found", exception.getMessage());
        verify(userService).findById(1L);
        verify(expenseRepository, never()).save(any(Expense.class));
    }

    @Test
    void getUserExpenses_Success() {
        // Given
        List<Expense> expectedExpenses = Arrays.asList(testExpense);
        when(expenseRepository.findByUserIdOrderByExpenseDateDesc(1L)).thenReturn(expectedExpenses);

        // When
        List<Expense> actualExpenses = expenseService.getUserExpenses(1L);

        // Then
        assertNotNull(actualExpenses);
        assertEquals(1, actualExpenses.size());
        assertEquals("Groceries", actualExpenses.get(0).getTitle());

        verify(expenseRepository).findByUserIdOrderByExpenseDateDesc(1L);
    }

    @Test
    void deleteExpense_Success() {
        // Given
        when(expenseRepository.deleteByIdAndUserId(1L, 1L)).thenReturn(1);

        // When & Then
        assertDoesNotThrow(() -> expenseService.deleteExpense(1L, 1L));
        verify(expenseRepository).deleteByIdAndUserId(1L, 1L);
    }

    @Test
    void deleteExpense_NotFound_ThrowsException() {
        // Given
        when(expenseRepository.deleteByIdAndUserId(1L, 1L)).thenReturn(0);

        // When & Then
        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> expenseService.deleteExpense(1L, 1L));

        assertEquals("Expense not found or access denied", exception.getMessage());
        verify(expenseRepository).deleteByIdAndUserId(1L, 1L);
    }
}