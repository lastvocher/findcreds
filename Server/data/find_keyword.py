import os
import datetime
import json

def search_in_files():
    """
    Search for fixed keywords in all .txt files in the current directory and subdirectories.
    Results are saved to a JSON file automatically named with the pattern ddmmyyyyHHMMSS.json.
    """
    # Fixed keywords array
    keywords = [
        "gov.kh",
    ]

    results = []
    current_time = datetime.datetime.now().strftime("%d-%m-%Y %H:%M:%S")  # Current time for results
    output_filename = datetime.datetime.now().strftime("%d%m%Y%H%M%S") + ".json"  # Output filename

    # Walk directories recursively
    for root, _, files in os.walk(os.getcwd()):
        for file in files:
            if file.endswith(".txt"):  # Only scan .txt files
                file_path = os.path.join(root, file)
                try:
                    with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                        for line_num, line in enumerate(f, start=1):
                            # Check each keyword
                            if any(keyword in line for keyword in keywords):
                                filename_only = f"{os.path.basename(file_path)}:{line_num}"  # file name + line number

                                # Try to split by ":" first
                                parts = line.strip().split(":")
                                if len(parts) >= 3:
                                    url_path = ":".join(parts[:-2]).strip()  # Join head as URL/path
                                    username = parts[-2].strip()            # Username = penultimate part
                                    password = parts[-1].strip()            # Password = last part
                                else:
                                    # If ":" split fails, try "|"
                                    parts = line.strip().split("|")
                                    if len(parts) >= 3:
                                        url_path = parts[0].strip()         # URL
                                        username = parts[1].strip()         # Username
                                        password = parts[2].strip()         # Password
                                    else:
                                        # Fallback: take the whole line as url_path
                                        url_path = line.strip()
                                        username = ""
                                        password = ""

                                # Compose JSON record
                                result = {
                                    "filename": filename_only,
                                    "url_path": url_path,
                                    "username": username,
                                    "password": password,
                                    "run_time": current_time
                                }

                                print(json.dumps(result, ensure_ascii=False, indent=2))
                                results.append(result)
                except Exception as e:
                    print(f"Unable to read file: {file_path}. Error: {e}")

    # Save results to timestamped JSON file
    if results:
        try:
            with open(output_filename, "w", encoding="utf-8") as f:
                json.dump(results, f, ensure_ascii=False, indent=2)
            print(f"Results saved to: {output_filename}")
        except Exception as e:
            print(f"Unable to write file: {output_filename}. Error: {e}")
    else:
        print("No matching results found.")

if __name__ == "__main__":
    search_in_files()
