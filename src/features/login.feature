@ui
Feature: User login
  As a registered customer
  I want to log in to the store
  So that I can browse and buy products

  Background:
    Given I am on the Swag Labs login page

  @smoke
  Scenario: Successful login with valid credentials
    When I log in as "standard_user" with the default password
    Then I should see the "Products" page

  Scenario: Locked out user cannot log in
    When I log in as "locked_out_user" with the default password
    Then I should see the login error "Sorry, this user has been locked out."

  Scenario Outline: Login fails with invalid credentials
    When I log in with username "<username>" and password "<password>"
    Then I should see the login error "<error>"

    Examples:
      | username      | password     | error                                                      |
      | standard_user | wrong_pass   | Username and password do not match any user in this service |
      | unknown_user  | secret_sauce | Username and password do not match any user in this service |
      |               | secret_sauce | Username is required                                       |
      | standard_user |              | Password is required                                       |
