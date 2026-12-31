"""Companion Flask REST API for The 12:00 Time Capsule (Asia/Kolkata gated)."""

from datetime import datetime
from zoneinfo import ZoneInfo

from flask import Flask, jsonify, request
from flask_cors import CORS

from models import get_connection, init_db

IST = ZoneInfo("Asia/Kolkata")
UNLOCK_AT = datetime(2027, 1, 1, 0, 0, 0, tzinfo=IST)

app = Flask(__name__)
CORS(app)
init_db()

MAIN_WISH = {
    "title": "To my favourite people,",
    "paragraphs": [
        "As we step into 2027, I just want to take a moment to appreciate each one of you.",
        "Life gets busy, days pass quickly, and sometimes we forget to tell the people around us how much they mean to us.",
        "But before another year begins, I want you to know that having you as a part of my journey made 2026 a little more beautiful.",
        "Thank you for the random conversations, the laughter, the silly moments, the unforgettable memories and even the little things that might have seemed ordinary at the time.",
        "I don't know what 2027 has planned for any of us, but I genuinely hope it brings you happiness that stays, opportunities that excite you, success that makes you proud, peace when life gets overwhelming, and people who appreciate you just as much as you deserve.",
        "May you achieve the things you've been silently wishing for. May you find courage in difficult moments, reasons to smile on ordinary days, and countless beautiful memories along the way.",
        "No matter where life takes us, I hope we continue to have reasons to look back and smile.",
        "Here's to another year of growing, laughing, making memories and being there for one another.",
    ],
    "closing": "Happy New Year 2027!",
    "signOff": "With lots of love,\nYour friend ❤️",
}

VISHRUTHA_LETTER = (
    "Well, where do I even start? ❤️\n\n"
    "Looking back at 2026, I didn't want the year to end without telling you something honestly — "
    "not just fancy New Year wishes, but what I genuinely feel about our friendship.\n\n"
    "The truth is, I'm really sorry for the time I misread things and drifted away from you "
    "without really understanding. I know I could have handled that better. Getting to know who you really are — "
    "and having this friendship today — means more to me than I usually say out loud.\n\n"
    "What matters most to me is what we built after that. You're someone I can genuinely laugh "
    "with, talk to without pretending, and actually count on. In a year full of rushed days and "
    "changing people, having a friendship that feels this honest and comforting is really rare.\n\n"
    "As we step into 2027, I truly wish you peace on the hard days, happiness that stays, and "
    "success in every dream you're working toward. I hope this new year gives you countless reasons "
    "to smile — and plenty more good memories for us to look back on.\n\n"
    "Happy New Year 2027, Vishrutha! ❤️\n\n"
    "Stay happy and keep smiling."
)


def seed_if_empty() -> None:
    conn = get_connection()
    count = conn.execute("SELECT COUNT(*) FROM friends").fetchone()[0]
    if count == 0:
        conn.execute(
            """
            INSERT INTO friends
              (name, slug, caption, star_color, pos_x, pos_y, photo_url, greeting, quote, letter, sign_off, is_featured, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                "Vishrutha",
                "vishrutha",
                "A special person in my 2026.",
                "#F6E2B3",
                50,
                42,
                "/photos/vishrutha.jpg",
                "Dear Vishrutha,",
                "No matter how unexpectedly a friendship begins, sometimes it turns out to be something worth appreciating.",
                VISHRUTHA_LETTER,
                "With warm wishes,\nHarshal N Raj",
                1,
                1,
            ),
        )
        conn.commit()
    conn.close()


seed_if_empty()


def is_unlocked() -> bool:
    return datetime.now(IST) >= UNLOCK_AT


@app.get("/api/capsule/status")
def capsule_status():
    now_ist = datetime.now(IST)
    remaining_ms = max(0, int((UNLOCK_AT - now_ist).total_seconds() * 1000))
    return jsonify(
        {
            "isUnlocked": now_ist >= UNLOCK_AT,
            "serverTimeIso": now_ist.isoformat(),
            "unlockTimeIso": UNLOCK_AT.isoformat(),
            "remainingMs": remaining_ms,
            "timezone": "Asia/Kolkata",
        }
    )


@app.get("/api/friends")
def list_friends():
    unlocked = is_unlocked()
    conn = get_connection()
    rows = conn.execute(
        "SELECT id, name, slug, caption, star_color, pos_x, pos_y, photo_url, is_featured, sort_order "
        "FROM friends ORDER BY is_featured DESC, sort_order ASC, id ASC"
    ).fetchall()
    conn.close()
    return jsonify(
        {
            "unlocked": unlocked,
            "friends": [
                {
                    "id": r["id"],
                    "name": r["name"],
                    "slug": r["slug"],
                    "caption": r["caption"],
                    "starColor": r["star_color"],
                    "posX": r["pos_x"],
                    "posY": r["pos_y"],
                    "photoUrl": r["photo_url"],
                    "isFeatured": bool(r["is_featured"]),
                    "sortOrder": r["sort_order"],
                    "isLetterLocked": not unlocked,
                }
                for r in rows
            ],
        }
    )


@app.get("/api/friends/<int:friend_id>/letter")
def get_letter(friend_id: int):
    if not is_unlocked():
        return (
            jsonify(
                {
                    "error": "This letter is sealed until January 1, 2027 at 12:00 AM IST.",
                    "unlockTimeIso": UNLOCK_AT.isoformat(),
                    "timezone": "Asia/Kolkata",
                }
            ),
            403,
        )
    conn = get_connection()
    row = conn.execute("SELECT * FROM friends WHERE id = ?", (friend_id,)).fetchone()
    conn.close()
    if not row:
        return jsonify({"error": "Friend not found."}), 404
    return jsonify(
        {
            "friend": {
                "id": row["id"],
                "name": row["name"],
                "caption": row["caption"],
                "starColor": row["star_color"],
                "photoUrl": row["photo_url"],
                "greeting": row["greeting"],
                "quote": row["quote"],
                "letter": row["letter"],
                "signOff": row["sign_off"],
            }
        }
    )


@app.get("/api/main-wish")
def main_wish():
    if not is_unlocked():
        return jsonify({"error": "Locked until January 1, 2027 at 12:00 AM IST."}), 403
    return jsonify({"wish": MAIN_WISH})


@app.get("/api/wishes")
def list_wishes():
    conn = get_connection()
    rows = conn.execute(
        "SELECT id, author_name, wish_text, pos_x, pos_y, created_at FROM wishes ORDER BY id DESC LIMIT 40"
    ).fetchall()
    conn.close()
    return jsonify(
        {
            "wishes": [
                {
                    "id": r["id"],
                    "authorName": r["author_name"],
                    "wishText": r["wish_text"],
                    "posX": r["pos_x"],
                    "posY": r["pos_y"],
                    "createdAt": r["created_at"],
                }
                for r in rows
            ]
        }
    )


@app.post("/api/wishes")
def create_wish():
    payload = request.get_json(silent=True) or {}
    author = (payload.get("authorName") or "A friend").strip()[:40]
    text = (payload.get("wishText") or "").strip()
    if len(text) < 4 or len(text) > 260:
        return jsonify({"error": "Wish must be between 4 and 260 characters."}), 400
    conn = get_connection()
    cur = conn.execute(
        "INSERT INTO wishes (author_name, wish_text, pos_x, pos_y) VALUES (?, ?, ?, ?)",
        (author, text, 50.0, 48.0),
    )
    conn.commit()
    wish_id = cur.lastrowid
    conn.close()
    return (
        jsonify(
            {
                "wish": {
                    "id": wish_id,
                    "authorName": author,
                    "wishText": text,
                    "posX": 50.0,
                    "posY": 48.0,
                }
            }
        ),
        201,
    )


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
