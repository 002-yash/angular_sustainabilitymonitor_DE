import fitz  # Import PyMuPDF
import time
import os

def extract_file_info(filename):
    # Remove the file extension
    base_name = os.path.basename(os.path.splitext(filename)[0])
    # Split the base name into parts
    parts = base_name.split('_')

    # Assign the parts to corresponding variables
    report_company = parts[0]
    report_type = parts[1]
    report_language = parts[2]
    report_year = parts[3]

    return report_company, report_type, report_language, report_year

def process_files_in_folder(input_folder, output_folder, keywords):
    # Iterate through each file in the folder
    for filename in os.listdir(input_folder):
        # Check if the file is a PDF
        if filename.lower().endswith('.pdf'):
            file_path = os.path.join(input_folder, filename)
            print(f"Processing file: {file_path}")
            main(file_path, output_folder, keywords)

def main(file_path, output_folder, keywords):
    # Open the PDF file with fitz
    doc = fitz.open(file_path)
    num_pages = len(doc)
    pages_with_keywords = []
    try:
        # Iterate through each page
        for page_num in range(num_pages):
            page = doc.load_page(page_num)  # Load the page
            text = page.get_text("text")

            # Initialize a dictionary to keep track of keyword counts
            keyword_counts = {keyword: 0 for keyword in keywords}

            # Check if the page contains any of the keywords
            for keyword in keywords:
                if keyword.lower() in text.lower():
                    keyword_counts[keyword] += 1

            # Check if at least two keywords are present
            if sum(keyword_counts.values()) >= 2:
                pages_with_keywords.append(page_num)

        # Create a new PDF file with only the pages that contain the keywords
        new_doc = fitz.open()

        for page_num in pages_with_keywords:
            new_doc.insert_pdf(doc, from_page=page_num, to_page=page_num)  # Insert the page into the new document

        report_company, report_type, report_language, report_year = extract_file_info(file_path)

        # Save the new PDF to a file
        if len(new_doc) > 0:
            # Create the output folder if it doesn't exist
            if not os.path.exists(output_folder):
                os.makedirs(output_folder)
            # Ensure the filename is correctly formatted
            new_filename = os.path.join(output_folder, f"consumption_{report_company}_{report_year}.pdf")
            new_doc.save(new_filename)
            print(f"Extracted {len(new_doc)} pages in {new_filename}.")
        else:
            print(f"No pages with the specified keywords found in {file_path}.")

    finally:
        # Close the documents
        doc.close()
        new_doc.close()

if __name__ == "__main__":
    # keywords = ["emission", "scope 1", "scope 2", "scope 3", "scope_1", "scope_2", "scope_3", "scope-1", "scope-2", "scope-3"]
    keywords = ["energy","consumption", "water","renewable","fuel","waste"]
    input_folder = "C:\\Users\\Dinh\\Documents\\Python\\AnnualReport"
    output_folder = "C:\\Users\\Dinh\\Documents\\Python\\FilteredReports_consumption"
    if not os.path.exists(output_folder):
    # Create the folder
        os.makedirs(output_folder)
        print(f"Created folder: {output_folder}")
    else:
        print(f"Folder '{output_folder}' already exists.")
    # Calculate and print the execution time
    start_time = time.time()
    # Call the main function
    process_files_in_folder(input_folder, output_folder, keywords)
    end_time = time.time()
    print(f"Execution time: {end_time - start_time} seconds")