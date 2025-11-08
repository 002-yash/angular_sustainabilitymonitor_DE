# Sustainability Monitor Frontend

This project was generated with Angular CLI version 13.2.0.

## Get started

### Clone the repo

```shell
git clone https://github.com/sustainability-monitor/website.git
cd website/frontend
```

### Install npm packages

Install the `npm` packages described in the `package.json` and verify that it works:

```shell
npm install
npm run start
```

The `npm run start` command builds (compiles TypeScript and copies assets) the application into `dist/`, watches for changes to the source files, and runs `lite-server` on port `4200`.

Shut it down manually with `Ctrl-C`.

# 📁 Project Structure Overview

This project is organized into modular components to support scalability and maintainability. Below is an overview of the key folders and their roles.

---

## 🧩 `layouts/`

This folder contains the **main layout components** of the application. These include structural elements like headers, footers, and page wrappers, ensuring consistent design and layout across different pages of the app.

---

## 🧩 `components/`

This folder holds additional **reusable and standalone components** used throughout the application:

- **firm-details** – Displays detailed profiles of firms.
- **repository-view** – Component for displaying and browsing firms reports.

---

## 📊 `dashboards/` _(Most Important Section)_

This is the **core module** of the application, responsible for displaying all analytical dashboards:

- **`dashboard-container/`**:  
  The main component responsible for rendering the dashboard tab on the website. Acts as a container and router for all dashboard views.

- **`firm-analysis/`**:  
  A dashboard that focuses on analyzing data specific to individual firms.

- **`sector-analysis/`**:  
  Provides a broad analysis across various sectors, useful for industry-level insights.

- **`indicator-analysis/`**:  
  Focused on evaluating key performance indicators (KPIs), offering comparisons and trends.

- **`firm-textual-analysis/`**:  
  Performs textual analysis on firm-related data, such as reports or summaries.

Each of these subcomponents is self-contained and tailored to a specific type of analysis, making the dashboard system modular and easy to extend.

---

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.
