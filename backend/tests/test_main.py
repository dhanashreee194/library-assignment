import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(__file__)))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from main import app, get_db
import models
from database import Base

# Configure test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

TestingSessionLocal = sessionmaker(
    autocommit=False, autoflush=False, bind=engine
)


# Override database dependency for testing
def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


# Initialize database for tests
Base.metadata.create_all(bind=engine)

client = TestClient(app)


# Clear database before each test
@pytest.fixture(autouse=True)
def clear_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


# Test creating a new book
def test_create_book():
    res = client.post(
        "/books",
        json={
            "title": "Test Book",
            "author": "Tester",
            "quantity": 5,
        },
    )

    assert res.status_code == 200

    data = res.json()
    assert data["title"] == "Test Book"
    assert data["available_count"] == 5


# Test getting all books
def test_get_books():
    client.post(
        "/books",
        json={
            "title": "Book 1",
            "author": "A",
            "quantity": 3,
        },
    )

    res = client.get("/books")

    assert res.status_code == 200
    assert len(res.json()) == 1


# Test registering a new member
def test_create_member():
    res = client.post(
        "/members",
        json={
            "name": "John",
            "email": "john@test.com",
        },
    )

    assert res.status_code == 200
    assert res.json()["email"] == "john@test.com"


def test_duplicate_member_email():
    client.post(
        "/members",
        json={
            "name": "John",
            "email": "john@test.com",
        },
    )

    res = client.post(
        "/members",
        json={
            "name": "Jane",
            "email": "john@test.com",
        },
    )

    assert res.status_code == 400


def test_borrow_book():
    book = client.post(
        "/books",
        json={
            "title": "Borrow Book",
            "author": "A",
            "quantity": 1,
        },
    ).json()

    member = client.post(
        "/members",
        json={
            "name": "User",
            "email": "user@test.com",
        },
    ).json()

    res = client.post(
        "/borrow",
        json={
            "book_id": book["id"],
            "member_id": member["id"],
        },
    )

    assert res.status_code == 200


def test_return_book():
    book = client.post(
        "/books",
        json={
            "title": "Return Book",
            "author": "A",
            "quantity": 1,
        },
    ).json()

    member = client.post(
        "/members",
        json={
            "name": "User2",
            "email": "user2@test.com",
        },
    ).json()

    client.post(
        "/borrow",
        json={
            "book_id": book["id"],
            "member_id": member["id"],
        },
    )

    res = client.post(
        "/return",
        json={"book_id": book["id"]},
    )

    assert res.status_code == 200
