
import tabula
from PyPDF2 import PdfWriter,PdfReader
import pandas as pd
import os
import PyPDF2
import warnings
warnings.filterwarnings('ignore', category=pd.errors.ParserWarning)

file_dir = "./AnnualReport/Airbus-Annual-Report-2023.pdf"
folder_path = "C:\\Users\\Dinh\\Documents\\Python\\AnnualReport"
# def list_directories_in_folder(folder_path):
#     # Initialize an empty list to store directory names
#     directories = []
    
#     # Walk through all items in the given folder
#     for root, dirs, files in os.walk(folder_path):
#         # Add each directory name to the list
#         directories.extend(dirs)
    
#     return directories

# # Specify the path to the folder you want to scan
# # folder_path = './AnnualReport'

# # Call the function and print the list of directories
# directories_list = list_directories_in_folder(folder_path)
# print("Directories in the folder:", directories_list)


# Define the keywords to search for water usage
# keywords = ["sustainable", "sustainability"]
# keywords = ["energy consumed", "energy consumption"]
# keywords = ["CO2 emission", "CO2"]
# keywords = ["company waste","waste"]
keywords = ["emission"]

# Open the PDF file
with open(file_dir, 'rb') as file:
    pdf_reader = PyPDF2.PdfReader(file)
    num_pages = len(pdf_reader.pages)
    pages_with_keywords = []

    # Iterate through each page
    for page_num in range(num_pages):
        page = pdf_reader.pages[page_num]
        text = page.extract_text()
        
        # Check if the page contains any of the keywords
        for keyword in keywords:
            if keyword.lower() in text.lower():
                pages_with_keywords.append(page_num)
                break  # No need to check further keywords on this page

    # Create a new PDF file with only the pages that contain the keywords
    new_pdf = PyPDF2.PdfWriter()

    for page_num in pages_with_keywords:
        page = pdf_reader.pages[page_num]
        new_pdf.add_page(page)

    # Write the new PDF to a file
    with open('Airbus_2023_emission.pdf', 'wb') as output_pdf:
        new_pdf.write(output_pdf)

print(f"Extracted {len(pages_with_keywords)} pages.")