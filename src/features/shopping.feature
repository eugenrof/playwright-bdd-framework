@ui
Feature: Shopping cart
  As a logged-in customer
  I want to add products to my cart
  So that I can purchase them

  Background:
    Given I am logged in as the standard user

  @smoke
  Scenario: Add a single product to the cart
    When I add "Sauce Labs Backpack" to the cart
    Then the cart badge should show 1
    When I open the cart
    Then the cart should contain:
      | Sauce Labs Backpack |

  Scenario: Add multiple products to the cart
    When I add the following products to the cart:
      | product                   |
      | Sauce Labs Backpack       |
      | Sauce Labs Bike Light     |
      | Sauce Labs Bolt T-Shirt   |
    Then the cart badge should show 3

  Scenario: Remove a product from the cart
    Given I add "Sauce Labs Onesie" to the cart
    When I remove "Sauce Labs Onesie" from the cart
    Then the cart badge should not be displayed

  Scenario Outline: Sort products
    When I sort products by "<sort option>"
    Then the products should be sorted by "<sort option>"

    Examples:
      | sort option         |
      | Name (A to Z)       |
      | Name (Z to A)       |
      | Price (low to high) |
      | Price (high to low) |
