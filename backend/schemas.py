from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional


# Request schema for creating a book
class BookCreate(BaseModel):
    title: str
    author: str
    quantity: int


# Response schema for book details
class BookResponse(BaseModel):
    id: int
    title: str
    author: str
    quantity: int
    available_count: int

    class Config:
        from_attributes = True


# Request schema for creating a member
class MemberCreate(BaseModel):
    name: str
    email: EmailStr


# Response schema for member details
class MemberResponse(BaseModel):
    id: int
    name: str
    email: str

    class Config:
        from_attributes = True


# Request schema for borrowing a book
class BorrowRequest(BaseModel):
    book_id: int
    member_id: int


# Request schema for returning a book
class ReturnRequest(BaseModel):
    book_id: int


# Response schema for loan details including book and member info
class LoanResponse(BaseModel):
    id: int

    book_id: int
    book_title: str

    member_id: int
    member_name: str

    borrowed_at: datetime
    returned_at: Optional[datetime]

    class Config:
        from_attributes = True
