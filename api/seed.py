"""Made-up demo data: python seed.py. Safe to run again."""
import sys
from datetime import date

from sqlalchemy import delete
from werkzeug.security import generate_password_hash

from app import create_app, db
from models import Entry, Placement, User
from services import create_placement, monday_of

PEOPLE = [  # invented people
    ('lecturer@example.com', 'Mercy Gathoni', 'lecturer'),
    ('rewinds@example.com', 'Peter Kariuki', 'supervisor'),
    ('wiring@example.com', 'Esther Wambui', 'supervisor'),
    ('dennis@example.com', 'Dennis Kiprotich', 'student'),
    ('faith@example.com', 'Faith Njeri Mwangangi', 'student'),  # unplaced
]
WEEKS = [  # tasks, skills, hours, status, supervisor's comment
    ('Rewound a 2 hp borehole pump motor.', 'Winding, megger test', 40,
     'approved', None),
    ('Off sick; clinic note given to the supervisor.', 'None', 0,
     'submitted', None),
    ('Rewound a 5.5 kW three-phase motor.', 'Winding diagrams', 45,
     'returned', 'Add the motor ratings you recorded.'),
]


def seed(session):
    for model in (Entry, Placement, User):  # children first
        session.execute(delete(model))
    hashed = generate_password_hash('logbook-demo-2026')  # demo only
    u = {}
    for email, name, role in PEOPLE:
        u[email] = User(email=email, full_name=name, role=role,
                        password_hash=hashed)
        session.add(u[email])
    session.flush()  # the users get their ids

    dennis = create_placement(
        session, student=u['dennis@example.com'],
        supervisor=u['rewinds@example.com'],
        lecturer=u['lecturer@example.com'],
        workplace='Motor rewinding workshop, Karatina',
        starts_on=date(2026, 9, 7), ends_on=date(2026, 11, 27))

    for i, (tasks, skills, hours, status, comment) in enumerate(WEEKS):
        day = date(2026, 9, 9 + 7 * i)  # Wednesdays
        session.add(Entry(placement=dennis, week_starting=monday_of(day),
                          tasks=tasks, skills=skills, hours=hours,
                          status=status, comment=comment))
    session.flush()


def main():
    app = create_app()
    if app.config['APP_ENV'] == 'production':
        sys.exit('seed.py never runs in production.')
    with app.app_context():
        seed(db.session)
        db.session.commit()
    print('Seeded 5 users, 1 placement and 3 entries.')


if __name__ == '__main__':
    main()
