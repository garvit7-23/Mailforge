from .db import Base, engine
from .models import Project, ApiKey, Email

def init():
    Base.metadata.create_all(bind=engine)

if __name__ == "__main__":
    init()
