##  **About**
Atolla is an open source task management web app you can run on your local machine! In order to give users full control 
of their data, and for simplicity, we are running this on localhost. This also allows a user to edit the software as 
they please, and not be confined to outside constrains.

## **INSTALLATION** ##
## **NEEDED TO RUN**
1. XAMPP installation  
2. Compiler of your choice (VSCode works nicely!)
3. Node.js and React installation

## **Functionalities**
- Create a new task  
- Edit an existing task  
- Delete a task  
- Mark a task as completed  
- Set task priority (low / medium / high)  
- Search for tasks  
- See tasks by category  
- Rollover unfinished tasks to the next day  
- Use color tags for your tasks


## **How to run**
1. In backend directory, rename the "dotenv" file (may be a .txt file on your machine) to ".env" as the FULL name
2. Open up XAMPP.  
3. Click **Start** on the Apache server actions.  
4. Click **Start** on the MySQL server actions, and press **Admin** to open phpMyAdmin.  
5. Open both the **Backend** and **Frontend** folders in your compiler.  
6. Open two Git Bash terminals and run `cd Backend` in one and `cd Frontend` in the other.  
7. Run `npm install` in both terminals to install dependencies.  
8. Run `npm start` in both terminals to start the servers.  
9. The app should now open in your browser at `http://localhost:3000`.

## **First time using the database**
1. Create a new database named `atolla`.  
2. Run the SQL commands from `sql.txt` in this repository to initialize the database tables.
3. Follow steps in sql.txt, there is a separation between some lines.
4. Optional: Feel free to edit .env as you please.


## ** Contributors **
- Musharrat Chowdhury
- Craig Dewaele
- Cooper Parks
- Samah Musleh  

