##  **About**
Atolla is an open source task management web app you can run on your local machine! In order to give users full control 
of their data, and for simplicity, we are running this on localhost. This also allows a user to edit the software as 
they please, and not be confined to outside constrains.

## **INSTALLATION** ##
## **NEEDED TO RUN**
1. XAMPP installation  
2. Compiler of your choice (VSCode works nicely!)
3. Node.js and React installation

## **How to run**
1. Open up XAMPP.  
2. Click **Start** on the Apache server actions.  
3. Click **Start** on the MySQL server actions, and press **Admin** to open phpMyAdmin.  
4. Open both the **Backend** and **Frontend** folders in your compiler.  
5. Open two Git Bash terminals and run `cd Backend` in one and `cd Frontend` in the other.  
6. Run `npm install` in both terminals to install dependencies.  
7. Run `npm start` in both terminals to start the servers.  
8. The app should now open in your browser at `http://localhost:3000`.

## **First time using the database**
1. Create a new database named `atolla`.  
2. Run the SQL commands from `sql.txt` in this repository to initialize the database tables.
3. Follow steps in sql.txt, there is a separation between some lines.
4. Optional: Feel free to edit .env as you please.
