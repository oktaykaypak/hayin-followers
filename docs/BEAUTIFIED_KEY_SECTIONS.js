/**
 * BEAUTIFIED KEY SECTIONS
 * Extracted from minified bundle for security analysis
 * Original file: Hh.md (72,302 bytes)
 * 
 * This file contains beautified versions of the most critical functions
 * for security analysis purposes.
 */

// ============================================================================
// MODULE 135: UTILITY FUNCTIONS (Critical for API calls)
// ============================================================================

/**
 * Generates Instagram GraphQL query URL for fetching followers
 * @param {string} endCursor - Pagination cursor (optional)
 * @returns {string} Instagram GraphQL API URL
 */
function urlGenerator(endCursor) {
    var userId = getCookie("ds_user_id");
    
    if (endCursor === undefined) {
        return 'https://www.instagram.com/graphql/query/?query_hash=3dec7e2c57367ef3da3d987d89f9dbc8&variables={"id":"' + 
               userId + 
               '","include_reel":"true","fetch_mutual":"false","first":"24"}';
    } else {
        return 'https://www.instagram.com/graphql/query/?query_hash=3dec7e2c57367ef3da3d987d89f9dbc8&variables={"id":"' + 
               userId + 
               '","include_reel":"true","fetch_mutual":"false","first":"24","after":"' + 
               endCursor + 
               '"}';
    }
}

/**
 * Generates Instagram unfollow endpoint URL
 * @param {string} userId - Instagram user ID to unfollow
 * @returns {string} Unfollow API endpoint URL
 */
function unfollowUserUrlGenerator(userId) {
    return "https://www.instagram.com/web/friendships/" + userId + "/unfollow/";
}

/**
 * Reads cookie value from document.cookie
 * @param {string} cookieName - Name of the cookie to read
 * @returns {string|null} Cookie value or null if not found
 */
function getCookie(cookieName) {
    var cookieString = "; " + document.cookie;
    var cookieParts = cookieString.split("; " + cookieName + "=");
    
    if (cookieParts.length !== 2) {
        return null;
    }
    
    return cookieParts.pop().split(";").shift();
}

/**
 * Promise-based delay function
 * @param {number} milliseconds - Delay duration in milliseconds
 * @returns {Promise} Promise that resolves after the delay
 */
function sleep(milliseconds) {
    return new Promise(function(resolve) {
        setTimeout(resolve, milliseconds);
    });
}

/**
 * Copies user list to clipboard
 * @param {Array} users - Array of user objects
 */
async function copyListToClipboard(users) {
    // Sort users by username
    var sortedUsers = users.slice().sort(function(a, b) {
        return a.username > b.username ? 1 : -1;
    });
    
    // Build newline-separated string
    var userListText = "";
    sortedUsers.forEach(function(user) {
        userListText += user.username + "\n";
    });
    
    // Copy to clipboard
    await navigator.clipboard.writeText(userListText);
    alert("List copied to clipboard!");
}

/**
 * Filters users based on display criteria
 * @param {Array} results - All user results
 * @param {Array} whitelistedResults - Whitelisted users
 * @param {string} currentTab - Current tab ("non_whitelisted" | "whitelisted")
 * @param {string} searchTerm - Search filter term
 * @param {Object} filter - Filter options
 * @returns {Array} Filtered user list
 */
function getUsersForDisplay(results, whitelistedResults, currentTab, searchTerm, filter) {
    var displayedUsers = [];
    
    for (var i = 0; i < results.length; i++) {
        var user = results[i];
        var isWhitelisted = whitelistedResults.find(function(w) { return w.id === user.id; }) !== undefined;
        
        // Tab filtering
        switch (currentTab) {
            case "non_whitelisted":
                if (isWhitelisted) continue;
                break;
            case "whitelisted":
                if (!isWhitelisted) continue;
                break;
            default:
                assertUnreachable(currentTab);
        }
        
        // Filter options
        if (!filter.showPrivate && user.is_private) continue;
        if (!filter.showVerified && user.is_verified) continue;
        if (!filter.showFollowers && user.follows_viewer) continue;
        if (!filter.showNonFollowers && !user.follows_viewer) continue;
        
        // Profile picture filter
        var withoutProfilePictureIds = [
            "44884218_345707102882519_2446069589734326272_n",
            "464760996_1254146839119862_3605321457742435801_n"
        ];
        if (!filter.showWithOutProfilePicture && 
            withoutProfilePictureIds.some(function(id) { return user.profile_pic_url.includes(id); })) {
            continue;
        }
        
        // Search filter
        var matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.full_name.toLowerCase().includes(searchTerm.toLowerCase());
        if (searchTerm !== "" && !matchesSearch) continue;
        
        displayedUsers.push(user);
    }
    
    return displayedUsers;
}

// ============================================================================
// MODULE 221: MAIN APPLICATION (Critical for understanding behavior)
// ============================================================================

/**
 * Main application entry point
 * This is the IIFE that runs when the script loads
 */
(function() {
    "use strict";
    
    // Check if running on Instagram
    if (location.hostname !== "www.instagram.com") {
        alert("Can be used only on Instagram routes");
        return;
    }
    
    // Replace page content
    document.title = "InstagramUnfollowers";
    document.body.innerHTML = "";
    
    // Render React app
    React.render(
        React.createElement(function() {
            // State management
            var state = React.useState({ status: "initial" });
            var appState = state[0];
            var setAppState = state[1];
            
            var toastState = React.useState({ show: false });
            var toast = toastState[0];
            var setToast = toastState[1];
            
            var timingState = React.useState({
                timeBetweenSearchCycles: 1000,
                timeToWaitAfterFiveSearchCycles: 10000,
                timeBetweenUnfollows: 4000,
                timeToWaitAfterFiveUnfollows: 300000
            });
            var timings = timingState[0];
            var setTimings = timingState[1];
            
            var scanningPaused = false;
            
            // Determine if process is active
            var isActiveProcess = false;
            switch (appState.status) {
                case "initial":
                    isActiveProcess = false;
                    break;
                case "scanning":
                case "unfollowing":
                    isActiveProcess = appState.percentage < 100;
                    break;
                default:
                    assertUnreachable(appState);
            }
            
            // Before unload warning
            React.useEffect(function() {
                function handleBeforeUnload(event) {
                    if (isActiveProcess) {
                        if (event) {
                            event.returnValue = "Changes you made may not be saved.";
                        }
                        return "Changes you made may not be saved.";
                    }
                }
                
                window.addEventListener("beforeunload", handleBeforeUnload);
                return function() {
                    window.removeEventListener("beforeunload", handleBeforeUnload);
                };
            }, [isActiveProcess, appState]);
            
            // Scanning effect - Fetches followers from Instagram API
            React.useEffect(function() {
                if (appState.status !== "scanning") return;
                
                (async function() {
                    var results = [];
                    var cycleCount = 0;
                    var url = urlGenerator();
                    var hasNextPage = true;
                    var totalProcessed = 0;
                    var totalCount = -1;
                    
                    while (hasNextPage) {
                        var responseData = null;
                        
                        try {
                            var response = await fetch(url);
                            var jsonData = await response.json();
                            responseData = jsonData.data.user.edge_follow;
                        } catch (error) {
                            console.error(error);
                            continue; // Retry on error
                        }
                        
                        // First iteration: get total count
                        if (totalCount === -1) {
                            totalCount = responseData.count;
                        }
                        
                        hasNextPage = responseData.page_info.has_next_page;
                        url = urlGenerator(responseData.page_info.end_cursor);
                        totalProcessed += responseData.edges.length;
                        
                        // Add users to results
                        responseData.edges.forEach(function(edge) {
                            results.push(edge.node);
                        });
                        
                        // Update state
                        setAppState(function(currentState) {
                            if (currentState.status !== "scanning") return currentState;
                            return Object.assign({}, currentState, {
                                percentage: Math.floor(totalProcessed / totalCount * 100),
                                results: results
                            });
                        });
                        
                        // Pause handling
                        if (scanningPaused) {
                            await sleep(1000);
                            console.info("Scan paused");
                            continue;
                        }
                        
                        // Rate limiting delay
                        var delay = Math.floor(
                            Math.random() * (timings.timeBetweenSearchCycles - 0.7 * timings.timeBetweenSearchCycles) +
                            timings.timeBetweenSearchCycles
                        );
                        await sleep(delay);
                        
                        // After 6 cycles, wait longer
                        cycleCount++;
                        if (cycleCount > 6) {
                            cycleCount = 0;
                            setToast({
                                show: true,
                                text: "Sleeping " + (timings.timeToWaitAfterFiveSearchCycles / 1000) + " seconds to prevent getting temp blocked"
                            });
                            await sleep(timings.timeToWaitAfterFiveSearchCycles);
                        }
                        
                        setToast({ show: false });
                    }
                    
                    setToast({ show: true, text: "Scanning completed!" });
                })();
            }, [appState.status]);
            
            // Unfollowing effect - Unfollows selected users
            React.useEffect(function() {
                if (appState.status !== "unfollowing") return;
                
                var csrftoken = getCookie("csrftoken");
                if (csrftoken === null) {
                    throw new Error("csrftoken cookie is null");
                }
                
                (async function() {
                    var processedCount = 0;
                    var selectedUsers = appState.selectedResults;
                    
                    for (var i = 0; i < selectedUsers.length; i++) {
                        var user = selectedUsers[i];
                        
                        (async function(user) {
                            processedCount++;
                            var percentage = Math.floor(processedCount / selectedUsers.length * 100);
                            
                            try {
                                // Unfollow request
                                await fetch(unfollowUserUrlGenerator(user.id), {
                                    headers: {
                                        "content-type": "application/x-www-form-urlencoded",
                                        "x-csrftoken": csrftoken
                                    },
                                    method: "POST",
                                    mode: "cors",
                                    credentials: "include"
                                });
                                
                                // Success
                                setAppState(function(currentState) {
                                    if (currentState.status !== "unfollowing") return currentState;
                                    return Object.assign({}, currentState, {
                                        percentage: percentage,
                                        unfollowLog: currentState.unfollowLog.concat([{
                                            user: user,
                                            unfollowedSuccessfully: true
                                        }])
                                    });
                                });
                            } catch (error) {
                                console.error(error);
                                
                                // Failure
                                setAppState(function(currentState) {
                                    if (currentState.status !== "unfollowing") return currentState;
                                    return Object.assign({}, currentState, {
                                        percentage: percentage,
                                        unfollowLog: currentState.unfollowLog.concat([{
                                            user: user,
                                            unfollowedSuccessfully: false
                                        }])
                                    });
                                });
                            }
                            
                            // Last user - done
                            if (user === selectedUsers[selectedUsers.length - 1]) {
                                return "break";
                            }
                            
                            // Rate limiting delay
                            var delay = Math.floor(
                                Math.random() * (1.2 * timings.timeBetweenUnfollows - timings.timeBetweenUnfollows) +
                                timings.timeBetweenUnfollows
                            );
                            await sleep(delay);
                            
                            // After every 5 unfollows, wait 5 minutes
                            if (processedCount % 5 !== 0) {
                                // Continue normally
                            } else {
                                setToast({
                                    show: true,
                                    text: "Sleeping " + (timings.timeToWaitAfterFiveUnfollows / 60000) + " minutes to prevent getting temp blocked"
                                });
                                await sleep(timings.timeToWaitAfterFiveUnfollows);
                            }
                            
                            setToast({ show: false });
                        })(user);
                    }
                })();
            }, [appState.status]);
            
            // Component rendering based on state
            var mainComponent = null;
            switch (appState.status) {
                case "initial":
                    mainComponent = React.createElement(NotSearching, {
                        onScan: function() {
                            // Load whitelisted users from localStorage
                            var whitelistedJson = localStorage.getItem("iu_whitelisted-results");
                            var whitelisted = whitelistedJson === null ? [] : JSON.parse(whitelistedJson);
                            
                            // Start scanning
                            setAppState({
                                status: "scanning",
                                page: 1,
                                searchTerm: "",
                                currentTab: "non_whitelisted",
                                percentage: 0,
                                results: [],
                                selectedResults: [],
                                whitelistedResults: whitelisted,
                                filter: {
                                    showNonFollowers: true,
                                    showFollowers: false,
                                    showVerified: true,
                                    showPrivate: true,
                                    showWithOutProfilePicture: true
                                }
                            });
                        }
                    });
                    break;
                case "scanning":
                    mainComponent = React.createElement(Searching, {
                        state: appState,
                        setState: setAppState,
                        scanningPaused: scanningPaused,
                        pauseScan: function() { scanningPaused = !scanningPaused; },
                        // ... other props
                    });
                    break;
                case "unfollowing":
                    mainComponent = React.createElement(Unfollowing, {
                        state: appState,
                        // ... props
                    });
                    break;
                default:
                    assertUnreachable(appState);
            }
            
            return React.createElement("main", { id: "main", role: "main", className: "iu" },
                React.createElement("section", { className: "overlay" },
                    React.createElement(Toolbar, {
                        state: appState,
                        setState: setAppState,
                        scanningPaused: scanningPaused,
                        isActiveProcess: isActiveProcess,
                        // ... other props
                    }),
                    mainComponent,
                    toast.show && React.createElement(Toast, {
                        show: toast.show,
                        message: toast.text,
                        onClose: function() { setToast({ show: false }); }
                    })
                )
            );
        }),
        null,
        document.body
    );
})();

// ============================================================================
// MODULE 563: CONSTANTS
// ============================================================================

var INSTAGRAM_HOSTNAME = "www.instagram.com";
var UNFOLLOWERS_PER_PAGE = 50;
var WHITELISTED_RESULTS_STORAGE_KEY = "iu_whitelisted-results";
var DEFAULT_TIME_BETWEEN_SEARCH_CYCLES = 1000; // 1 second
var DEFAULT_TIME_TO_WAIT_AFTER_FIVE_SEARCH_CYCLES = 10000; // 10 seconds
var DEFAULT_TIME_BETWEEN_UNFOLLOWS = 4000; // 4 seconds
var DEFAULT_TIME_TO_WAIT_AFTER_FIVE_UNFOLLOWS = 300000; // 5 minutes
var WITHOUT_PROFILE_PICTURE_URL_IDS = [
    "44884218_345707102882519_2446069589734326272_n",
    "464760996_1254146839119862_3605321457742435801_n"
];

// ============================================================================
// NOTES ON OTHER MODULES
// ============================================================================

/*
 * Module 763: React/Preact library (v18.3.1)
 *   - Full React implementation
 *   - Component lifecycle, hooks, reconciliation
 * 
 * Module 100: CSS styles
 *   - Inline stylesheet with all application styles
 * 
 * Module 43: Searching component
 *   - Displays user list with filters
 *   - Handles whitelist management
 *   - Pagination controls
 * 
 * Module 138: Toolbar component
 *   - Header with logo, search, settings
 *   - Copy list functionality
 * 
 * Module 925: Unfollowing component
 *   - Displays unfollow progress
 *   - Shows success/failure log
 */

