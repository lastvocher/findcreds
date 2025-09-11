import os
import json
import random
import string
from datetime import datetime

# Get the current working directory
current_dir = os.getcwd()
file1_path = os.path.join(current_dir, "generated_records_4.json")

# Function to generate a random username
def generate_username():
    return ''.join(random.choices(string.ascii_letters + string.digits, k=8))

# Function to generate a random password
def generate_password():
    return ''.join(random.choices(string.ascii_letters + string.digits + "!@#$%^&*", k=10))

# Configuration
num_records = 1_000_000  # Total records to generate
chunk_size = 50_000      # Process in chunks to avoid memory issues

with open(file1_path, "w", encoding="utf-8") as f:
    f.write("[\n")  # Start of JSON array

    first_record = True  # To manage comma placement

    for chunk_start in range(0, num_records, chunk_size):
        records_chunk = []
        for i in range(chunk_size):
            if chunk_start + i >= num_records:
                break  # Avoid exceeding total records

            record = {
                "filename": f"record_{chunk_start + i + 1}.txt",
                "url_path": "https://example.com/login",
                "username": generate_username(),
                "password": generate_password(),
                "run_time": datetime.now().strftime("%d-%m-%Y %H:%M:%S")
            }
            records_chunk.append(record)

        # Write each record individually to keep the JSON valid
        for record in records_chunk:
            if not first_record:
                f.write(",\n")
            else:
                first_record = False
            json.dump(record, f, indent=4)

    f.write("\n]\n")  # End of JSON array

print(f"✅ JSON file has been created at: {file1_path}")
