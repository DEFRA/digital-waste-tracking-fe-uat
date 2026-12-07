@issue=DR-154 @defra-id-stub @defra-id-real @debug
Feature: Cookie Banner
    As a user of the service
    I want to accept or reject GA cookies
    So that I can control whether these cookies are added to my computer

    
    Scenario: Display cookie banner
        When a user visits the service for the first time
        Then the cookie banner should be displayed on the page
    
    @debug
    Scenario: Accept cookies
        Given a user visits the service for the first time
        When the user accepts the cookies
        Then the accepted cookie banner should be displayed on the page
        And Cookies page must reflect the user's cookie preferences as accepted
    
    Scenario: Reject cookies
        Given a user visits the service for the first time
        When the user rejects the cookies
        Then the rejected cookie banner should be displayed on the page
        And Cookies page must reflect the user's cookie preferences as rejected
    
    Scenario Outline: User hides cookie message after they <cookieAction> cookies
        Given a user visits the service for the first time
        And the user <cookieAction> the cookies
        When the user hides the cookie message
        Then the cookie banner should not be displayed on the page

    Examples:
        | cookieAction |
        | accepts      |
        | rejects      |
    


    # cookie banner must be continued to display if the user has not accepted or rejected the cookies
    # verify ga cookies are also getting saved 