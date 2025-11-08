# -*- coding: utf-8 -*-
"""
Created on Mon May 20 11:50:00 2024

@author: dinh
"""

import cv2
import numpy as np
from PIL import Image
from PyPDF2 import PdfReader
import fitz  # Import PyMuPDF

def create_gaborfilter():
    """Create a Gabor filter."""
    ksize = (21, 21)  # Kernel size
    sigma = 1.0       # Standard deviation of the gaussian envelope
    theta = np.pi / 4  # Orientation of the normal to the parallel stripes of a Gabor function
    lambd = np.pi / 4  # Wavelength of the sinusoidal factor
    gamma = 0.5       # Spatial aspect ratio
    psi = np.pi / 2   # Phase offset
    ktype = cv2.CV_64F  # Type of filter coefficients
    
    # Generate the Gabor kernel
    gabor_kernel = cv2.getGaborKernel(ksize, sigma, theta, lambd, gamma, psi, ktype)
    return gabor_kernel

def apply_filter(image, gabor_kernel):
    """Apply Gabor filter to an image."""
    if len(image.shape) == 3:
        image = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    filtered_image = cv2.filter2D(image, cv2.CV_8UC1, gabor_kernel)
    return filtered_image

def detect_edges(image):
    """Detect edges in an image using Canny Edge detection."""
    min_interval = 120
    max_interval = 250
    edges = cv2.Canny(image, min_interval, max_interval)
    return edges

def save_image(image, filename):
    """Save an image to disk."""
    cv2.imwrite(filename, image)

def main():
    # Read the PDF file
    pdf_path = 'C:\\Users\\Dinh\\Documents\\Python\\Airbus_2023_CO2_emission.pdf'
    doc = fitz.open(pdf_path)

    # Define the DPI for the output images
    dpi = 300
    
    # Iterate through each page in the PDF
    for page_number in range(len(doc)):
        # Get the page's pixmap (image representation)
        page = doc.load_page(page_number)

        pix = page.get_pixmap()
        # Convert the pixmap to a NumPy array
        image_data = np.array(pix.samples)
        # Save the page as an image
        # Replace 'output_directory' with the path where you want to save the images
        pix.pil_save(f'C:\\Users\\Dinh\\Documents\\Python\\page_{page_number}.png')
    
        print("Images extracted successfully.")
       

        # Apply Gabor filter
        gabor_kernel = create_gaborfilter()
        print("success gaborfilter")
        gabor_filtered_image = apply_filter(image_data, gabor_kernel)

        # Detect edges using Canny Edge detection
        edges = detect_edges(gabor_filtered_image)

        # Save the processed image
        save_image(edges, f'edges_page_{page_number}.png')

if __name__ == "__main__":
    main()