@api
Feature: Posts API
  As an API consumer
  I want to read and create posts
  So that I can integrate with the blog service

  @smoke
  Scenario: Retrieve a single post
    When I send a GET request to "/posts/1"
    Then the response status should be 200
    And the response JSON field "id" should equal 1
    And the response JSON should contain the fields "userId, id, title, body"

  Scenario: Retrieve the list of posts
    When I send a GET request to "/posts"
    Then the response status should be 200
    And the response JSON should be a list of 100 items

  Scenario: Create a new post
    When I send a POST request to "/posts" with JSON body:
      """
      {
        "title": "BDD with Playwright",
        "body": "Gherkin makes tests readable",
        "userId": 1
      }
      """
    Then the response status should be 201
    And the response JSON field "title" should equal "BDD with Playwright"

  Scenario: Requesting a non-existing post
    When I send a GET request to "/posts/99999"
    Then the response status should be 404
