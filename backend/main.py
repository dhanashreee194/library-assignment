from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List

import models
from database import engine, SessionLocal

from schemas import (
    BookCreate,
    BookResponse,
    MemberCreate,
    MemberResponse,
    BorrowRequest,
    ReturnRequest,
    LoanResponse,
)

# Initialize database tables
models.Base.metadata.create_all(bind=engine)

# Create FastAPI application instance
app = FastAPI(title="Library Management API")

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency for database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Create a new book in the library
@app.post("/books", response_model=BookResponse)
def create_book(book: BookCreate, db: Session = Depends(get_db)):

    new_book = models.Book(
        title=book.title,
        author=book.author,
        quantity=book.quantity,
        available_count=book.quantity,
    )

    db.add(new_book)
    db.commit()
    db.refresh(new_book)

    return new_book


@app.get("/books", response_model=List[BookResponse])
def get_books(db: Session = Depends(get_db)):

    return db.query(models.Book).all()


# Register a new member in the library
@app.post("/members", response_model=MemberResponse)
def create_member(member: MemberCreate, db: Session = Depends(get_db)):

    new_member = models.Member(
        name=member.name,
        email=member.email,
    )

    db.add(new_member)

    try:
        db.commit()
        db.refresh(new_member)
    except IntegrityError:
        # Email must be unique
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )

    return new_member


# Borrow a book and create a loan record
@app.post("/borrow")
def borrow_book(data: BorrowRequest, db: Session = Depends(get_db)):

    book = db.query(models.Book).filter_by(id=data.book_id).first()
    member = db.query(models.Member).filter_by(id=data.member_id).first()

    if not book:
        raise HTTPException(404, "Book not found")

    if not member:
        raise HTTPException(404, "Member not found")

    if book.available_count <= 0:
        raise HTTPException(400, "Book out of stock")

    # Create loan record for the borrowing
    loan = models.Loan(
        book_id=data.book_id,
        member_id=data.member_id,
        borrowed_at=datetime.utcnow(),
        returned_at=None,
    )

    db.add(loan)

    # Decrease available count
    book.available_count -= 1

    db.commit()

    return {"message": "Book borrowed successfully"}


# Mark a book as returned and update loan record
@app.post("/return")
def return_book(data: ReturnRequest, db: Session = Depends(get_db)):

    # Find the active loan for this book
    loan = (
        db.query(models.Loan)
        .filter(
            models.Loan.book_id == data.book_id,
            models.Loan.returned_at == None,
        )
        .first()
    )

    if not loan:
        raise HTTPException(404, "No active loan found")

    # Record return timestamp
    loan.returned_at = datetime.utcnow()

    book = db.query(models.Book).filter_by(id=data.book_id).first()

    # Increase available count only if not at max
    if book.available_count < book.quantity:
        book.available_count += 1

    db.commit()

    return {"message": "Book returned successfully"}


# Get borrowing history for a specific member
@app.get(
    "/members/{member_id}/loans",
    response_model=List[LoanResponse],
)
def get_member_loans(member_id: int, db: Session = Depends(get_db)):

    loans = (
        db.query(models.Loan, models.Book, models.Member)
        .join(models.Book, models.Loan.book_id == models.Book.id)
        .join(models.Member, models.Loan.member_id == models.Member.id)
        .filter(models.Loan.member_id == member_id)
        .order_by(models.Loan.borrowed_at.desc())
        .all()
    )

    # Format response data
    result = []

    for loan, book, member in loans:
        result.append({
            "id": loan.id,

            "book_id": book.id,
            "book_title": book.title,

            "member_id": member.id,
            "member_name": member.name,

            "borrowed_at": loan.borrowed_at,
            "returned_at": loan.returned_at,
        })

    return result


# Get all registered members
@app.get("/members", response_model=list[MemberResponse])
def get_members(db: Session = Depends(get_db)):
    return db.query(models.Member).all()

# Remove a member from the library
@app.delete("/members/{member_id}")
def delete_member(member_id: int, db: Session = Depends(get_db)):

    member = db.query(models.Member).filter_by(id=member_id).first()

    if not member:
        raise HTTPException(404, "Member not found")

    db.delete(member)
    db.commit()

    return {"message": "Member deleted"}
