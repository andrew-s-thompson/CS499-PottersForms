# Designing Potter's Wheel Web-Based Form Deployment Interface
### Andrew Thompson
### CS 499 (Web Development)

## Project Description
This application plays a role in the Senior Design Project for Potter's Wheel. The senior design project is responsible for digitizing Potter's Wheel collection of forms, and this application will be specifically scoped toward designing the user-facing web interface for digital form submissions by providing a user interface to deploy forms by creating, editing, and deleting them. The application is essentially, an online form submission interface, similar to Google Forms or Microsoft Forms. However, it offers custom connections, custom forms submitted directly to Google Drive and corresponding record sheets, with a user interface for Potters Wheel to control the forms.
Potter's Wheel will benefit from this digitization of form submission because their current form collection process is to manually print out paper forms, handing them out to the students and parents who will be responsible for filling out and returning the forms in person. One major inconveniences of this process is the responsibility of students and parents to keep track of, fill out, and return paper forms. Another major inconvenience of this form collection is that Potter's Wheel now has numerous 3 inch binders full of completed forms. At any point if they need to check whether a student has completed their form or who still needs to complete forms, the process of manually sorting through all of the papers is tedious, time consuming, and takes away from the time that they can dedicate toward their mission as a nonprofit organization. Therefore, the proposed solution is to collect forms digitally and keep a record sheet of who has completed each form and, therefore, who still needs to. This solution is targeted to easing the form distribution, collection, and record sorting that are associated with the initial process.
This solution itself is part of a larger senior project solution. Therefore, the interface designed within consists of a React frontend, Node.js backend, and PostgreSQL database. The senior project final solution will not utilize the backend designed within. Instead, it will use an API with very similar logic, implemented differently.
Future opportunities present themselves with this solution regarding the opportunity for people filling out forms who may not speak English or be able to read, by introducing the accessibility features that come with technology such as translation and text-to-speech.
The problem this solution solves is filling the need for a user-interface that allows users to submit forms online, rather than filling them all out on paper and allows Potter's Wheel to modify the forms that are available. This ends up supporting the web form collection and ability to edit available forms. A user will be able to open this web interface and select which form they would like to fill out. Then, the form's content will be loaded/rendered into the DOM and the form options will appear. The user will be able to complete the form and interact with the form elements, submitting them, and confirming their submission. Additionally, a Potter's Wheel employee will be able to use the interface to edit forms, add new forms, and delete unused forms.


### The current deployment lives at:
### https://andrew-s-thompson.github.io/CS499-PottersForms/
This site is UI only, backend and database integration aren't currently available on the page deployment.

To run the project locally, you need two terminals: one for the backend server and one for the frontend (first, ensure that you have node.js installed).
The repository has two folders: `server` (the Express backend, which stores forms in PostgreSQL) and `potters-forms` (the React frontend).

Terminal 1 (backend):
`cd server` (from the repo root)
`npm install`
`npm start`

Terminal 2 (frontend):
`cd potters-forms` (from the repo root)
`npm install`
`npm run dev`

Additionally, you will need to create a potters_forms database for the backend to connect to. Create a .env file in the server/ directory. The contents should look like this with the correct information filled in: 
PGHOST=localhost
PGPORT=5432
PGDATABASE=potters_forms
PGUSER=______
PGPASSWORD=______

I wrote the queries to create the database and tables and add one sample form into the schema.sql file. Start with the CREATE DATABASE command. Once the database is successfully created, navigate into the database to run the rest of the script. Then, run the two CREATE TABLE commands, and next, insert the example form. The tables are built with a JSONB column, which allows this solution to be conveniently switched to my senior project, which requires a payload structure to be sent and doesn't use a database. (JSONB will let this store a JSON payload as a column type in SQL so I don't have to create new backend logic to sort through the data, especially because the columns are different for different forms.)

The project should load on a localhost npm server. The frontend forwards `/api` requests to the backend at http://localhost:3001.

This project needs to connect to a database to store form submissions within the scope of CS499 to demonstrate database connection understanding. For this, all form submissions are stored in a database. The table is set up with CREATE TABLE in the schema.sql file. This will show how the table needs to be set up in the potters-forms database for the backend to connect to it (and be able to do insert, update, select, and delete operations - CRUD operations) 

## API and Database Overview:
### API Endpoints (using express in server.js)
These backend functions are closely modeled after the task-manager-2 backend

| Method | Path | Purpose | Example Request | Example Response |
|---|---|---|---|---|
| GET | `/api/forms` | Reads all forms to display them on the forms and admin pages. This is used to populate the FormList component, and provide details for the FormPage and EditFormPage | None | `[{"formId": "testform", "version": 1, "title": "Test Form", "fields": [...]}]` |
| POST | `/api/forms` | Creates a new form, which is done from the admin page. This has to have a form id and a fields body of form fields to make sure forms are unique, but in the newest version, the form id is created automatically from the selected title so the user doesn't need to know the naming conventions. (Duplicate IDs are harder to catch, but the user will be warned of duplicates via an alert popup) | `{"formId": "testform", "title": "Test Form", "fields": [{"key": "a", "label": "Question 1 (Text)", "type": "text", "required": false}]}` | The created form |
| PUT | `/api/forms/:formId` | Is used to replace an existing form with its edited version from the admin page. PUT was chosen over PATCH, because we don't use separate columns for every field. One JSONB column represents all fields, and needs to be replaced every update. | The full edited form (its `formId` must match the URL) | The updated form |
| DELETE | `/api/forms/:formId` | Deletes a form by form id, which occurs from the admin page. If a form has submissions that reference it, then it cannot be deleted so that answers can always be tied back to their questions. The user will receive an error if they try to delete a form that has submissions referencing it. | None | Empty |
| POST | `/api/forms/:formId/submissions` | Is used to save a user's answers to a form in the submissions table. This occurs from the main page, and not the admin page. | `{"answers": {"a": "hello", "b": true, "c": "2026-12-06"}}` | `{"id": "<uuid>", "form_id": "testform", "submitted_at": "<timestamp>"}` |
### Tables in the Database:
There are only two tables in the database, and they are relatively simple to support the senior project which requires a single JSON payload per form and submission. 

Therefore, the two tables are `submissions` and `forms` The forms table has a form_id text column as primary key, and a JSONB data column for the entire form's payload. The form_id column is used for matching for updates and deletes. 
The submissions table has an id column, primary key, that is generated using the gen_random_uuid() function. Then, it has a form_id column (not the unique value on this table because of multiple submissions per form). That form_id column is a foreign key that references the form_id primary key from the forms table. Then, it has an answers JSONB column that stores answers in the same structure as the form fields are stored. Finally, there is a submitted_at column that uses now() to record the time that submissions are submitted to the database. 

## Overview of the architecture:
### App.jsx:
The app file brings all of the components together into the user's front-end web interface. It originally held some overall states to track admin/home and the specific form in use, plus some functions to toggle the admin state and conditionally pull elements based on the form/admin states. However, react-router is now used and admin/home state was switched to a multipage solution, so app.jsx now routes between these. The states now track loading state and formList for the list of forms that load in from the database/backend.

### Header.jsx:
The header was designed with the Potter's Wheel color and logo to provide theme that matches their actual website. This is in line with the needs of my senior project as well, and helps support the visual polish, styling, and layout requirements. In the header, there is a button to toggle between admin/home which used to be states, but is now NavLinks for the multipage design.

### Content.jsx:
The content component is used to display all of the elements that go on a page. The content imports the Header, and allows additional react elements to be passed in as props to be the "children" of Content.

### FormList.jsx
FormList is the component that is conditionally rendered to display on the home page and admin page when no form is individually selected. The items in this list are able to be clicked and it is also designed to display the item from the list for every form that is stored in the database, by accepting the form payload as a prop so it can display the name and description of each when mapped to do so from the form payload. Also, when on the admin page, FormList allows the user to create new forms and add them to the list by title.

### FormPage.jsx
This component is what renders as the child of content when the view is not admin, and a form is selected. onSelect sets the selectedForm state and renders that form in a FormPage. This component does two things mainly. Firstly, it takes the form payload as a prop and sorts through its fields using a long if, then, else if, then, else chain to account for all of the possible form field types. The second part after displaying the fields, is to allow the user to fill them out and submit them with submitForm. A window.confirm popup will ask for confirmation to submit. submitForm officially POSTs the answers as json to the backend (which submits the json to the database) and fetches the response to make sure that the POST received a 200 success.

### EditFormPage.jsx
This component is extremely similar to the FormPage.jsx, but instead of filling out the form, it renders the form payload and allows the user to edit the form by adding, editing, or removing fields. It has a remove, edit item, and edit options function. The edits now persist in a database that stores the form types. In the most recent version, there is now an option to delete forms. There is an option to delete an existing form as well. The information about deleting forms in the database description also tells that a form with submissions cannot be deleted to avoid orphaning submissions to that form.  

App.jsx
|-> Content (always renders)
    |-> Header (has the home and admin NavLink buttons)
    |-> FormList (on click opens the two below depending on admin or home page and create forms)
        |-> FormPage (submit forms from here)
        |-> EditFormPage (edit and delete forms from here)

Known Issues (Limitations) and Future Improvements:
In the final senior project, forms should be designed to be tagged as active, or inactive, but for now forms are all actively displayed. Users cannot currently delete or mark old forms inactive to remove them from the UI. These forms can't be deleted because submissions in the submissions table reference the forms directly, and the answers wouldn't mean as much without being able to tell what questions they are for. Additionally, there is currently no way to view submissions to the forms outside of the database, which is future work, but will not occur directly from the interface.

Currently, one limitation is that the admin page is not currently hidden behind an authentication gate. Because that wasn't a core feature of the solution, just a possible thought, it wasn't a priority or core feature, but should be in future development. 

It currently seems possible to submit a blank signature despite the required attribute, which is likely a result of the way that react-signature-canvas is implemented. In the future, this application would ideally be able to truly require and enforce signing.


## Target Users
I expect this application to be used by Potter's Wheel program participants. These individuals are generally students in the Evansville Promise Neighborhood target schools and the parents or guardians of these students. In order to be a member of the Potter's Wheel programs, students generally have numerous forms, consent forms, releases, surveys, and other agreements to complete. For example, the Evansville Vanderburgh School Corporation has a grade release form that students must fill out and return to Potter's Wheel to release their grades so that Potter's Wheel knows how to to help these students through their tutoring programs. Additionally, the Evansville Promise Neighborhood has a consent form that students must complete to be measured as a part of the EPN initiatives. Another example would be a form to sign up for specific Potter's Wheel programs. Students who are interested in participating in the Potter's Wheel programs would fill out a form with information, the programs that they would like to participate in, and sign it with their parent or guardian.
Key notes to make are that some of these individuals may struggle with literacy or English reading, so a key benefit of online forms will be the capability to use screen readers and translation options.


## Core Features
1. **form selection page** for the user to select which form they would like to fill out. This lists all of the forms by fetching them from the backend.
2. **custom forms** are loaded on selection, building the forms and options from Potter's Wheel customizations so that they don't have to program in HTML/CSS/JS. This form creation, editing, and deletion occurs from an "admin" page.
3. **special form option types** that are not offered by basic form services like google forms (such as signature boxes) are available on top of traditional form options like select options and checkboxes. This allows users to sign their forms and complete the form mimicking the requirements of a paper form.
4. **submission confirmations** asks the user to verify all that they are ready to submit the values that they input. If they click yes, the form should be submitted, and if they click no, it should let them edit the form again.
5. **form submission** allows the user's form to be sent to a database (eventually to the other portions of the senior project). The web page will not display answers or have fetching, because this should not be possible to avoid exposing submitted personal information. The backend (and API in the final senior project) should send the data to the Potter's Wheel Google Drive instead. The submissions can also be accessed from pgAdmin4.

## Technologies
The main technologies for this solution are React, React Router, react-signature-canvas, and Vite for the frontend. React and Vite are configured by default when configuring the project. React Router is a library to allow for the development and routing/navigation of multi-page react projects. react-signature-canvas was an external component that I used to allow users to sign their form before submitting. In the backend, Node.js, Express, pg, and dotenv are the external technologies. Node.js is another default configuration for the project. Express is a library that helps with  backend management for Rest APIs, pg helps connect to the postgres database, and dotenv just lets the .env file be loaded conveniently for credentials. Then, the PostgreSQL database and pgAdmin 4 were used to connect to and interact with the database that the backend used. Finally, vitest was used for automated testing. 

## Screenshots of the application

The home (forms) page is displayed in this screenshot. ![Photo of forms view](screenshots/forms_view.png)
When you click a form from forms view to fill it out, it looks like in these two screenshots. ![EVSC form 1](screenshots/evsc_1.png) ![EVSC form 2](screenshots/evsc_2.png)

The admin view for editing forms is displayed in this photo. ![Photo of admin view](screenshots/admin_view.png)
Then, editing a form within the admin page looks like this with fields to change the description and form fields and types. ![Editing a form](screenshots/evsc_admin.png)

# Proposal Below
## Project Scope (Proposal)
This project is an appropriate size for approximately 8 weeks because it is reasonably scoped to standard HTML, CSS, and JS interactions, such as forms and form elements, multiple HTML pages, and dynamically loaded pages. However, on top of the traditionally expected parts, it will involve some customizations like signature boxes and API connections to load form elements dynamically. 

Essential functionality involves the ability to fill out forms and submit them. Form elements should be the typical options and some extras like signature boxes and input options to be determined. Additional and optional functionality in this form involve the dynamic loading of forms. The Proof of Concept of the project would be stable with forms being programmed, but dynamic loading would be helpful for Potter's Wheel to deploy additional forms. Another additional feature that would be optional but helpful is rendering the user's submissions as a PDF that matches the paper forms that Potter's Wheel collected, so that online and paper forms are stored in the same format. The most challenging part that I forsee is the PDF rendering portion, which will make it the last priority.

## Initial UI Sketch (Proposal)
Attached to the repository as initial-drawing.pdf

[Initial Drawing](initial-drawing.pdf)

## Initial Data Requirements (Proposal)
The application should mostly avoid locally storing values. However, it should be able to "load" forms dynamically from some sort of JSON or other format so that a future deployment can utilize a GET call to an API to truly load the forms  that Potter's Wheel has configured dynamically. For this project it is a good use case to load form data from a database, as a technical requirement for the project. Additionally, the completed forms will eventually be submitted to an outside source via a POST API call. However, for the scope of this project, a PostgreSQL database will be the destination to store and load submitted form data. This means that actual form configuration data (types, labels, questions, etc.) and submitted form values are the two types of data that will be needed and stored in the connected database.
A quick example of submitted form data could be
- Name
- Date
- Selected (from options)
- Agree (Yes/No) (Boolean)
- Signature
- Form Name (or ID)
- Phone Number
- Email
- Labels (no response, just form text)


