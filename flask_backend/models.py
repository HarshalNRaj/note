"""SQLite models and schema helpers for the companion Flask backend."""

import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "database.db"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_connection()
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS friends (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            slug TEXT NOT NULL UNIQUE,
            caption TEXT NOT NULL DEFAULT 'A special person in my 2026.',
            star_color TEXT NOT NULL DEFAULT '#E8C98A',
            pos_x REAL NOT NULL DEFAULT 50,
            pos_y REAL NOT NULL DEFAULT 50,
            photo_url TEXT NOT NULL DEFAULT '',
            greeting TEXT NOT NULL DEFAULT '',
            quote TEXT NOT NULL DEFAULT '',
            letter TEXT NOT NULL DEFAULT '',
            sign_off TEXT NOT NULL DEFAULT '',
            is_featured INTEGER NOT NULL DEFAULT 0,
            sort_order INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS wishes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            author_name TEXT NOT NULL,
            wish_text TEXT NOT NULL,
            pos_x REAL NOT NULL DEFAULT 50,
            pos_y REAL NOT NULL DEFAULT 50,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        """
    )
    conn.commit()
    conn.close()
