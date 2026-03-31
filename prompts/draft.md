# schedule builder

## purpose
create a web app that lets me build a schedule for the conference data in sessions-sorted.json.

## behavior
- the app will sequentialy display the available sessions for a day and time and allow me to select a session for that time. 
- after one of the availabe is selected, the app will save that
- the user can choose to skip that date/time
- the user can then command the app to step to the next date and time
- this will continue until there are no more sessions in the input data
- once all sessions are selected, the app will offer to download the selected sessions as a markdown file
- the app doesn't allow the user to modify items seleceted. if the user wants to change the results, they must rerun the entire sequence

## session data
- the app will use the data in "sessions/sessions-sorted.json"
- if feasable, the sessions-sorted.json data will be built directly into the app 
- since this is a simple on-off there should not be the need for an api or authentication. it will be run locally only, not public facing

## tools
- the app should be a single page app with all data loaded into the app rather than upload it from the server
- for the app use: 
  - vite
  - react router
  - typescript
  - tailwind.css
- use a simple python web server if possible becauise i want to host this on Firebase

## format
- when displaying the session data items for selection, format them in cards that show all the data items from the session list. 
- the session data has a title that can be very long.  show just the data that will fit in the card and if the user clicks on that it should use a popup dialog that shows all the data. everything else should fit on a card.

## Key Design Principles & UI/UX Trends
- Minimalist UI with Purpose: Modern minimalism moves beyond just empty space; every element must have a purpose to guide user attention and reduce cognitive load.
- Intuitive Navigation: Prioritize easy-to-use menus and clear visual hierarchy. Navigation should be discoverable and reduce the number of clicks or taps needed for core actions.
- Dark Mode as Standard: Dark mode is now an expected feature, not an extra. It helps with eye strain, saves battery on OLED screens, and provides a modern aesthetic.
- Accessibility-First Design: Designing for universal usability and accessibility is a core principle, ensuring a broader reach and better user experience for everyone.
- Meaningful Micro-interactions and Animation: Subtle animations and micro-interactions are used to provide clear feedback, confirm actions, and guide the user through the interface, serving as communication rather than mere decoration.
- Bold Typography and Color: Clean, sans-serif fonts (like Inter, Roboto, or Open Sans) with high contrast between text and background are recommended for readability. Vibrant color palettes are also a common trend.
- Immersive Elements: Subtle 3D visuals, soft shadows, and layered depth can make interfaces feel more tangible and premium without being overwhelming
