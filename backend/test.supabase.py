import sys
print("Starting test...")

try:
    from supabase import create_client
    print("✅ Supabase library imported")
except Exception as e:
    print(f"❌ Failed to import supabase: {e}")
    sys.exit(1)

try:
    import os
    from dotenv import load_dotenv
    print("✅ Other imports successful")
except Exception as e:
    print(f"❌ Failed to import dependencies: {e}")
    sys.exit(1)

try:
    load_dotenv()
    print("✅ .env file loaded")
except Exception as e:
    print(f"❌ Failed to load .env: {e}")
    sys.exit(1)

url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_KEY")

print(f"URL: {url}")
print(f"Key exists: {key is not None}")
print(f"Key length: {len(key) if key else 0}")

try:
    supabase = create_client(url, key)
    print("✅ Supabase client created successfully!")
    
    # Test a simple query
    result = supabase.table("tasks").select("*").limit(1).execute()
    print(f"✅ Connected to database! Found {len(result.data)} tasks")
except Exception as e:
    print(f"❌ Supabase error: {e}")
    import traceback
    traceback.print_exc()

print("Test complete!")