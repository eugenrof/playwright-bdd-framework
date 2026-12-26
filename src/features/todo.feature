@ui
Feature: Todo list
  As a user
  I want to manage a list of tasks
  So that I can keep track of what I need to do

  Background:
    Given I open the todo application

  @smoke
  Scenario: Add todo items
    When I add the todo "Buy groceries"
    And I add the todo "Walk the dog"
    Then my todo list should contain "Buy groceries" and "Walk the dog"
    And the todo counter should say "2 items left"

  Scenario: Complete a todo item
    Given I have added the todo "Write BDD tests"
    When I complete the todo "Write BDD tests"
    Then the todo "Write BDD tests" should be marked as completed
    And the todo counter should say "0 items left"

  Scenario: Filter active todos
    Given I have added the todo "Task one"
    And I have added the todo "Task two"
    And I complete the todo "Task one"
    When I filter the list by "Active"
    Then my todo list should contain only "Task two"

  Scenario: Delete a todo item
    Given I have added the todo "Temporary task"
    When I delete the todo "Temporary task"
    Then my todo list should be empty
