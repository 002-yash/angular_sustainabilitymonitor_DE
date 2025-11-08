# Sustainability Monitor Website

Repository for the project sustainability monitor. This project provides a public repository for corporate sustainability reports and interactive dashboards with indicators extracted from these documents that measure firms’ Environmental, Social, and Governance (ESG) performance for a broad span of firms and years.

We use a broad span of state-of-the-art methods to detect, extract, and analyze the ESG-related indicators contained in relevant reports. We rely on a cloud-based architecture hosted in AWS.

The Federal Ministry of Education and Research (BMBF) awarded this project an innovation professorship. Details are available at https://www.frankfurt-university.de/sustainability-monitor.

---

## Repository Structure

```
.
└── website
    ├── frontend
    └── backend
    └── utilities
```

---

## Installation

If you wish to run this app locally, clone this repo and install the dependencies.

```
Install Npm & Nodejs > 16.0

$ git clone https://github.com/sustainability-monitor/website.git
$ cd website

(For Backend)
$ cd backend
$ npm install
$ npm run start

(For Frontend)
$ cd frontend
$ npm install
$ npm run start
```

###

## Relevant Links

### List of Useful Python Libraries for Data Extraction from PDFs

- [pypdf](https://pypi.org/project/pypdf/)
- [Pikepdf: A Python library for reading and writing PDF, powered by QPDF](https://github.com/pikepdf/pikepdf)
- [Tabula: Tool for liberating data tables trapped inside PDF files](https://github.com/tabulapdf/tabula)
- [Camelot: PDF Table Extraction for Humans](https://github.com/atlanhq/camelot)
- [PDFminer · PyPI](https://pypi.org/project/pdfminer/)
- [Textract](https://textract.readthedocs.io/en/stable/))
- [Apache Tika](https://github.com/chrismattmann/tika-python)

### List of Useful Python Libraries for Natural Language Processing (NLP)

- [SpaCy: Industrial-strength Natural Language Processing in Python](https://spacy.io/)
- [NLTK](https://www.nltk.org/)
- [Transformers Models](https://pypi.org/project/transformers/)

### List of Useful Tools for Data annotation

- [labelbox](https://labelbox.com/education/) – apply for a free educational license
- [doccano](https://github.com/doccano/doccano) – open source

### List of Useful Links for Dashboard Deployment using Dash and Flask

- https://medium.com/@serdarilarslan/what-is-gunicorn-5e674fff131b
- https://www.nginx.com/resources/glossary/nginx/#:~:text=NGINX%20is%20open%20source%20software,for%20maximum%20performance%20and%20stability
- https://gist.github.com/sanrandry/bd4350a591f62eb259e48cd9fbfcd642
- https://medium.com/techfront/step-by-step-visual-guide-on-deploying-a-flask-application-on-aws-ec2-8e3e8b82c4f7
- https://shruti-roy.medium.com/hosting-a-dash-flask-app-in-aws-using-tmux-gunicorn-e1cefe8949f4

Migrate data of indicators:
New Data: Sustainability DB => indicators
Old Data: indicators DB => indicators
