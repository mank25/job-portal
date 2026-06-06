from logging.config import fileConfig
from sqlalchemy import create_engine, pool
from alembic import context
import os
from urllib.parse import quote_plus
from dotenv import load_dotenv

# Load .env
load_dotenv()

# Alembic Config
config = context.config

# Logging Config
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Import Base from your project
from database.database import Base,DATABASE_URL
target_metadata = Base.metadata

# Build DATABASE URL



def run_migrations_offline() -> None:
    context.configure(
        url=DATABASE_URL,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()

def run_migrations_online() -> None:
    connectable = create_engine(DATABASE_URL, poolclass=pool.NullPool)
    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()

if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
