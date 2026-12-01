
import os
from pathlib import Path

from dotenv import load_dotenv
from supabase import create_client

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY")

BUCKET_NAME = "campusmind-documents"

if not SUPABASE_URL or not SUPABASE_SECRET_KEY:
    raise ValueError("Supabase credentials are missing")

supabase = create_client(SUPABASE_URL, SUPABASE_SECRET_KEY)


def upload_file(file_path, content, content_type):
    return supabase.storage.from_(BUCKET_NAME).upload(
        path=file_path,
        file=content,
        file_options={
            "content-type": content_type,
            "upsert": "false"
        }
    )


def download_file(file_path):
    return supabase.storage.from_(BUCKET_NAME).download(file_path)


def delete_file(file_path):
    return supabase.storage.from_(BUCKET_NAME).remove([file_path])
