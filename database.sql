-- ========= 0. DATABASE BANAYEIN =========
CREATE DATABASE IF NOT EXISTS lms_db;
USE lms_db;

-- ========= 1. TABLE CREATION (Relational Model in BCNF) =========
-- Constraint #3 & #4

-- Entity 1: Members
CREATE TABLE Members (
    member_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    join_date DATE DEFAULT (CURRENT_DATE)
);

-- Entity 2: Books
CREATE TABLE Books (
    book_id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(100) NOT NULL,
    isbn VARCHAR(13) UNIQUE NOT NULL,
    available_copies INT NOT NULL,
    CONSTRAINT chk_available_copies CHECK (available_copies >= 0)
);

-- Entity 3: Staff
CREATE TABLE Staff (
    staff_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(50) DEFAULT 'Librarian'
);

-- Entity 4: Loans
CREATE TABLE Loans (
    loan_id INT PRIMARY KEY AUTO_INCREMENT,
    book_id INT NOT NULL,
    member_id INT NOT NULL,
    staff_id INT NOT NULL,
    issue_date DATE DEFAULT (CURRENT_DATE),
    due_date DATE DEFAULT (CURRENT_DATE + INTERVAL 14 DAY),
    return_date DATE, -- NULL agar book return nahi hui hai
    FOREIGN KEY (book_id) REFERENCES Books(book_id),
    FOREIGN KEY (member_id) REFERENCES Members(member_id),
    FOREIGN KEY (staff_id) REFERENCES Staff(staff_id)
);

-- Audit Table (Trigger ke liye)
CREATE TABLE AuditLog (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    action_description VARCHAR(255),
    action_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ========= 2. DUMMY DATA (Wahi data) =========

INSERT INTO Staff (name, role) VALUES 
('Mr. Sharma', 'Head Librarian'), ('Mrs. Verma', 'Librarian'), ('Mr. Singh', 'Assistant Librarian');

INSERT INTO Members (name, email, join_date) VALUES
('Aarav Gupta', 'aarav@example.com', '2023-01-15'), ('Aditi Rao', 'aditi@example.com', '2023-02-10'),
('Rohan Mehra', 'rohan@example.com', '2023-03-05'), ('Priya Sharma', 'priya@example.com', '2023-04-20'),
('Vikram Singh', 'vikram@example.com', '2023-05-11'), ('Saanvi Patel', 'saanvi@example.com', '2023-06-01'),
('Kabir Khan', 'kabir@example.com', '2023-07-19'), ('Myra Reddy', 'myra@example.com', '2023-08-22'),
('Arjun Das', 'arjun@example.com', '2023-09-30'), ('Diya Mehta', 'diya@example.com', '2023-10-14');

INSERT INTO Books (title, author, isbn, available_copies) VALUES
('Database System Concepts', 'Silberschatz', '9780073523323', 5),
('Operating System Concepts', 'Silberschatz', '9781118063330', 3),
('Introduction to Algorithms', 'Cormen', '9780262033848', 4),
('Clean Code', 'Robert C. Martin', '9780132350884', 7),
('The C Programming Language', 'Kernighan', '9780131103627', 6),
('Data Structures and Algorithms in Java', 'Goodrich', '9781118771334', 5),
('Artificial Intelligence: A Modern Approach', 'Russell & Norvig', '9780136042594', 2),
('Computer Networking: A Top-Down Approach', 'Kurose & Ross', '9780133594140', 8),
('The Pragmatic Programmer', 'Hunt & Thomas', '9780201616224', 4),
('Design Patterns', 'Gamma et al.', '9780201633610', 3),
('Harry Potter', 'J.K. Rowling', '9780747532743', 10),
('The Hobbit', 'J.R.R. Tolkien', '9780618260300', 8),
('1984', 'George Orwell', '9780451524935', 5),
('To Kill a Mockingbird', 'Harper Lee', '9780061120084', 4),
('The Great Gatsby', 'F. Scott Fitzgerald', '9780743273565', 6);

-- (Active, OVERDUE Loans - 2025-10-31 ke hisaab se)
INSERT INTO Loans (book_id, member_id, staff_id, issue_date, due_date) VALUES
(2, 1, 1, '2025-10-01', '2025-10-15'), (3, 3, 2, '2025-10-05', '2025-10-19'),
(6, 5, 3, '2025-10-10', '2025-10-24'), (1, 7, 1, '2025-10-12', '2025-10-26');


-- ========= 3. ADVANCED SQL (Constraint #6) - MySQL Syntax =========

-- ---- TRIGGER 1: Book issue hone par copy count kam karein ----
DELIMITER //
CREATE TRIGGER trg_on_book_loan
AFTER INSERT ON Loans
FOR EACH ROW
BEGIN
    UPDATE Books
    SET available_copies = available_copies - 1
    WHERE book_id = NEW.book_id;
END; //
DELIMITER ;

-- ---- TRIGGER 2: Book return hone par copy count badhayein ----
DELIMITER //
CREATE TRIGGER trg_on_book_return
AFTER UPDATE ON Loans
FOR EACH ROW
BEGIN
    -- Sirf tabhi run karein jab return_date NULL se NOT NULL set ho
    IF NEW.return_date IS NOT NULL AND OLD.return_date IS NULL THEN
        UPDATE Books
        SET available_copies = available_copies + 1
        WHERE book_id = NEW.book_id;
    END IF;
END; //
DELIMITER ;

-- ---- TRIGGER 3: Naya member add hone par AuditLog mein entry karein ----
DELIMITER //
CREATE TRIGGER trg_log_new_member
AFTER INSERT ON Members
FOR EACH ROW
BEGIN
    -- MySQL mein string jodne ke liye CONCAT() use hota hai
    INSERT INTO AuditLog (action_description)
    VALUES (CONCAT('New member added: ', NEW.name, ' (ID: ', NEW.member_id, ')'));
END; //
DELIMITER ;


-- ---- PROCEDURE 1: Naya book issue karna (Exception Handling ke saath) ----
DELIMITER //
CREATE PROCEDURE sp_IssueBook(
    IN p_member_id INT,
    IN p_book_id INT,
    IN p_staff_id INT
)
BEGIN
    DECLARE v_available_copies INT;
    
    -- Check karein ki book available hai ya nahi
    SELECT available_copies INTO v_available_copies
    FROM Books
    WHERE book_id = p_book_id;

    IF v_available_copies > 0 THEN
        INSERT INTO Loans (book_id, member_id, staff_id)
        VALUES (p_book_id, p_member_id, p_staff_id);
    ELSE
        -- **** EXCEPTION HANDLING ****
        -- '45000' ek general error state hai custom messages ke liye
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Book not available: All copies are currently on loan.';
    END IF;
END; //
DELIMITER ;


-- ---- PROCEDURE 2: Book return karna ----
DELIMITER //
CREATE PROCEDURE sp_ReturnBook(IN p_loan_id INT)
BEGIN
    UPDATE Loans
    SET return_date = CURRENT_DATE
    WHERE loan_id = p_loan_id AND return_date IS NULL;
END; //
DELIMITER ;


-- ---- PROCEDURE 3 (with CURSOR): Overdue books ki report ----
-- (MySQL mein cursor procedure ke andar hi use hota hai)
DELIMITER //
CREATE PROCEDURE sp_GetOverdueBooksReport()
BEGIN
    -- 1. Variables declare karein
    DECLARE v_done INT DEFAULT FALSE;
    DECLARE v_member_name VARCHAR(100);
    DECLARE v_book_title VARCHAR(255);
    DECLARE v_days_overdue INT;

    -- 2. CURSOR declare karein
    DECLARE cur_overdue CURSOR FOR
        SELECT m.name, b.title, DATEDIFF(CURRENT_DATE, l.due_date) AS overdue_days
        FROM Loans l
        JOIN Members m ON l.member_id = m.member_id
        JOIN Books b ON l.book_id = b.book_id
        WHERE l.return_date IS NULL AND l.due_date < CURRENT_DATE;

    -- 3. Cursor ke liye 'Not Found' handler
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;

    -- 4. Ek temporary table banayein results store karne ke liye
    DROP TEMPORARY TABLE IF EXISTS OverdueReport;
    CREATE TEMPORARY TABLE OverdueReport (
        member_name VARCHAR(100),
        book_title VARCHAR(255),
        days_overdue INT
    );

    -- 5. Cursor ko open karein aur loop karein
    OPEN cur_overdue;
    read_loop: LOOP
        FETCH cur_overdue INTO v_member_name, v_book_title, v_days_overdue;
        IF v_done THEN
            LEAVE read_loop;
        END IF;
        INSERT INTO OverdueReport VALUES (v_member_name, v_book_title, v_days_overdue);
    END LOOP;
    CLOSE cur_overdue;

    -- 6. Result dikhayein
    SELECT * FROM OverdueReport;
END; //
DELIMITER ;


-- ---- FUNCTION 1: Fine calculate karna ----
DELIMITER //
CREATE FUNCTION fn_CalculateFine(p_loan_id INT)
RETURNS NUMERIC(10, 2)
DETERMINISTIC
BEGIN
    DECLARE v_due_date DATE;
    DECLARE v_return_date DATE;
    DECLARE v_days_overdue INT;
    DECLARE v_fine NUMERIC(10, 2) DEFAULT 0.00;
    DECLARE v_fine_rate NUMERIC(10, 2) DEFAULT 10.00;

    SELECT due_date, IFNULL(return_date, CURRENT_DATE)
    INTO v_due_date, v_return_date
    FROM Loans
    WHERE loan_id = p_loan_id;

    IF v_return_date > v_due_date THEN
        -- MySQL mein DATEDIFF() use hota hai
        SET v_days_overdue = DATEDIFF(v_return_date, v_due_date);
        SET v_fine = v_days_overdue * v_fine_rate;
    END IF;
    
    RETURN v_fine;
END; //
DELIMITER ;


-- ---- PROCEDURE (Bonus): Naya member add karna Exception Handling ke saath ----
DELIMITER //
CREATE PROCEDURE sp_AddNewMember(
    IN p_name VARCHAR(100),
    IN p_email VARCHAR(100)
)
BEGIN
    -- Error message store karne ke liye naya variable
    DECLARE v_error_message VARCHAR(255);
    
    -- Error handler
    DECLARE EXIT HANDLER FOR 1062
    BEGIN
        -- 1. Pehle message ko variable mein banayein
        SET v_error_message = CONCAT('Cannot add member: Email "', p_email, '" already exists.');
        
        -- 2. Phir variable ko set karein
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = v_error_message;
    END;
    
    -- Agar error nahi aaya, toh insert karein
    INSERT INTO Members (name, email) VALUES (p_name, p_email);
END; 