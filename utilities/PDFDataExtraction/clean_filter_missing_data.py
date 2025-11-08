# -*- coding: utf-8 -*-
"""
Created on Wed Jul  3 11:48:28 2024

@author: dinh
"""

import pandas as pd

filepath= 'C:\\Users\\Dinh\\Documents\\Python\\cleaned_data_meet.xlsx'
df = pd.read_excel(filepath, sheet_name='Sheet1')
df['Year'] = df['Year'].astype(str)
df['CompanyName'] = df['CompanyName'].str.strip()
df['Year'] = df['Year'].str.strip()
year_list = ['2018', '2019','2020','2021','2022','2023']
company_list = df['CompanyName'].unique() 

missing_data = []

for company in company_list:
    #extract years for current company
    company_years = df[df['CompanyName']==company]['Year'].tolist()
    #find missing years
    for year in year_list:
        if year not in company_years:
            missing_data.append((company,year))

missing_df = pd.DataFrame(missing_data, columns=['CompanyName', 'Year'])

missing_df.to_excel("C:\\Users\\Dinh\\Documents\\Python\\missing_data.xlsx",index = False)
df.to_excel("C:\\Users\\Dinh\\Documents\\Python\\clean_file.xlsx",index = False)