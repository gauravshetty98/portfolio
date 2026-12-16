export interface ExperienceProject {
  title: string;
  objective: string;
  businessImpact: string;
  methodology: string;
  tools: string;
  challenges?: string;
  results: string;
  image?: string;
  link?: { url: string; text: string };
}

export interface Highlight {
  text: string;
  problem: string;
  built: string;
  result: string;
  image?: string;
  /** Headline number shown next to the bullet. */
  metric?: { value: string; label: string };
  /** Short qualitative impact, shown in place of a metric when there's no number. */
  outcome?: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  startDate: string;
  endDate: string;
  logo: string;
  /** Long-form description, used by the chatbot. */
  description: string;
  /** One-line summary shown on the site. */
  summary: string;
  /** Impact bullets. Each opens a short story on the site. */
  highlights: Highlight[];
  tags: string[];
  projects: ExperienceProject[];
}

export const experiences: Experience[] = [
  {
    id: "evercurrent",
    company: "EverCurrent",
    role: "Founding Product Engineer",
    period: "Jan 2026 - Current",
    startDate: "Jan 2026",
    endDate: "Current",
    logo: "/assets/evercurrent_logo_dark.svg",
    description:
      "EverCurrent builds AI agents for hardware teams that plug into the tools they already use, like Jira, GitHub, Slack, Teams and Outlook, to solve coordination, visibility and knowledge retrieval. As an AI & Data Science Engineer, I work across the stack, from agent skills, workflows and third-party integrations to analytics infrastructure and frontend user experience.",
    summary:
      "Building the AI product hardware teams use to run procurement, production scheduling and inventory.",
    highlights: [
      {
        text: "Turned enterprise customer requests into shipped features, from discovery call to release",
        problem: "Each enterprise hardware team works differently, and the product had to fit how they actually run.",
        built: "Lead discovery calls with enterprise customers and UX testing groups with real users, then build the fix across agents, backend and frontend.",
        result: "Customer requests go from first call to shipped feature in about 2 weeks.",
        metric: { value: "2 wks", label: "request \u2192 feature" },
      },
      {
        text: "Cut errors in users' workflows with a skills system that runs each team's own process",
        problem: "Agents could answer questions, but couldn't follow how a team actually works.",
        built: "A process-based skills workflow, plus a map that links the knowledge base to each product.",
        result: "20% fewer errors in users' workflows. Shipped as a core platform feature.",
        metric: { value: "\u221220%", label: "workflow errors" },
      },
      {
        text: "Put agents inside the tools teams already use, through integrations and MCP servers I built",
        problem: "Agents were cut off from GitHub, Slack, Teams, Outlook and Jira, where the work happens.",
        built: "Integrations and MCP servers, including GitHub from scratch, on one unified sync pipeline.",
        result: "Fewer sync failures, more consistent data and less upkeep.",
        metric: { value: "15+", label: "tools connected" },
      },
      {
        text: "Saved users hours every month with scheduled automations that let agents follow up on their own",
        problem: "Agents only did something when a person opened a chat.",
        built: "Conversation scheduling, notifications and a rebuilt email system, plus real-time chat fixes.",
        result: "About 30 hours saved per user each month, as agents send updates and follow-ups on a schedule.",
        metric: { value: "30 hrs", label: "saved / user / month" },
      },
      {
        text: "Roadmap decisions now run on usage data the team trusts, after I rebuilt product analytics",
        outcome: "data-led roadmap",
        problem: "Events were firing twice and sign-ups couldn't be traced to their source.",
        built: "Backend tracking in Amplitude with UTM and user attribution, and fixed the duplicate events.",
        result: "Product and marketing now plan with numbers they trust.",
      },
    ],
    tags: [
      "LLMs",
      "OpenAI SDK",
      "Sub-agent architecture",
      "FastMCP",
      "Weaviate",
      "Langfuse",
      "Python",
      "FastAPI",
      "React",
      "SQL",
      "AWS",
      "Docker",
      "Amplitude",
      "Customer discovery",
      "UX research",
    ],
    projects: [
      {
        title: "Building a Skills Architecture for AI Agents to Learn and Execute Custom Workflows",
        objective:
          "Led the development of a process-based skills workflow across multiple phases and built a new mapping system connecting the Knowledge Base directly to Products.",
        businessImpact:
          "These features formed a major architectural foundation for the platform, enabling structured skill management tied to processes and direct product-knowledge linkage for improved discoverability and relevance.",
        methodology:
          "Developed the workflow iteratively across multiple pull requests, progressively building out the architecture. Designed and implemented a relational mapping layer connecting knowledge articles to specific products. Also maintained the Daily Huddle workflow MCP (Model Context Protocol) and Langfuse scripts for LLM observability.",
        tools: "TypeScript, React, Node.js, PostgreSQL, Langfuse, Model Context Protocol (MCP)",
        results:
          "Successfully shipped the process-based skills workflow as a core platform feature and established a scalable knowledge-to-product mapping that improved content organization and accessibility.",
      },
      {
        title: "Integrating AI Agents with External Platforms — GitHub, Slack, Teams, Outlook & More",
        objective:
          "Build a GitHub integration from scratch and refactor the application's data synchronization processes for improved reliability.",
        businessImpact:
          "The GitHub integration enabled seamless connectivity between the platform and external development workflows, while the unified data pipeline reduced sync failures and improved data consistency across the application.",
        methodology:
          "Designed and implemented the GitHub integration end-to-end, handling OAuth flows, webhook processing, and data synchronization. Followed up with patches and fixes to ensure production reliability. Separately, refactored and unified disparate data synchronization processes into a cohesive pipeline.",
        tools: "TypeScript, GitHub API, OAuth, Webhooks, Node.js",
        results:
          "Delivered a production-ready GitHub integration and a unified data sync pipeline that improved system reliability and reduced maintenance overhead.",
      },
      {
        title: "Setting Up Product Usage Analytics and Event Tracking Dashboard to Understand User Behaviour",
        objective:
          "Implement comprehensive backend analytics using Amplitude to enable robust event tracking, user attribution, and data integrity across the platform.",
        businessImpact:
          "Accurate analytics data empowered product and marketing teams with reliable user journey visibility, UTM attribution, and engagement metrics for data-driven decision-making.",
        methodology:
          "Integrated the Amplitude Python SDK for backend event tracking. Implemented UTM event logging and database User ID (DBUserID) tracking for improved user attribution. Identified and fixed critical issues with duplicate event firing and implemented URL preservation to maintain analytics data accuracy.",
        tools: "Python, Amplitude SDK, PostgreSQL, TypeScript",
        results:
          "Established a reliable analytics infrastructure with accurate event tracking, eliminated duplicate events, and provided marketing and product teams with trustworthy user attribution data.",
      },
      {
        title: "Developing Scheduled Automation Pipelines Enabling Agents to Work Independently",
        objective:
          "Build a conversation scheduling and notification system, along with email infrastructure improvements and real-time chat optimizations.",
        businessImpact:
          "These systems enhanced user engagement through timely notifications and scheduling, while email and chat improvements ensured reliable and responsive communication across the platform.",
        methodology:
          "Built a Conversation Scheduler and comprehensive notification system. Developed half-hourly email scheduling capabilities and removed legacy cron job constraints to improve execution flexibility. Implemented logic for swapping temporary IDs with permanent message IDs to improve the real-time messaging experience.",
        tools: "TypeScript, Node.js, PostgreSQL, WebSockets, Cron/Scheduling",
        results:
          "Delivered a fully functional conversation scheduling and notification system, modernized the email infrastructure with flexible scheduling, and improved real-time chat reliability.",
      },
      {
        title: "Designing Frontend UIs for Chats and Building Internal Tooling for Platform Administration & Safe Feature Deployment",
        objective:
          "Improve platform navigation, build out admin capabilities, and introduce a feature management system for safe rollouts.",
        businessImpact:
          "Navigation improvements and admin tooling enhanced the overall user and administrator experience, while the feature flag system enabled the team to safely toggle new components and control feature releases.",
        methodology:
          "Designed and implemented a collapsible navigation bar that adjusts when opening conversations, later refining it to be click-based for better user control. Built the Focus Section for the Admin Panel. Introduced a JSON-based feature flag system to manage UI component visibility and feature rollouts.",
        tools: "React, TypeScript, Tailwind CSS, JSON",
        results:
          "Shipped a refined navigation experience, expanded admin panel capabilities, and established a feature flag system that gave the team control over progressive feature releases.",
      },
    ],
  },
  {
    id: "shiom",
    company: "Shiom.io",
    role: "AI Engineer",
    period: "Jan 2025 - Jan 2026",
    startDate: "Jan 2025",
    endDate: "Jan 2026",
    logo: "/assets/shiom_logo.jpeg",
    description:
      "Shiom is a start-up with a mission of cleaning the internet by providing ways to efficiently clean, transform and dig deep into underlying patterns in the data with their patented algorithms. As an AI Engineer, my work revolves around managing, optimizing and tracking performance metrics of these algorithms. It involves researching traditional and emerging technologies (Agentic AI & LLMs) which could help in solving problems faced by the company and its partners. Currently exploring AI generated data, patterns among them and algorithms to identify such data among many other projects.",
    summary:
      "Built LLM and RAG systems for a startup cleaning and standardising messy web data.",
    highlights: [
      {
        text: "Cut hours of manual research with RAG-powered semantic search over unstructured data",
        problem: "Finding answers in huge, messy datasets took hours of manual research.",
        built: "Retrieval-augmented generation pipelines using embeddings and vector search.",
        result: "About 10 hours of manual research saved every week. Fast, accurate search became a core platform capability.",
        metric: { value: "10 hrs", label: "saved / week" },
      },
      {
        text: "Lifted model accuracy by turning raw data from many sources into clean training sets",
        problem: "Inconsistent source data was holding back model quality.",
        built: "A standardisation pipeline across sources, while running the ML models and GPU clusters.",
        result: "Model accuracy up 4% on cleaner, standardised training data.",
        metric: { value: "+4%", label: "model accuracy" },
      },
      {
        text: "Ended manual reporting with automated ML pipelines and live dashboards",
        problem: "Stakeholders waited on manual reports to see model results.",
        built: "Pipelines that stream model outputs to AWS S3 and into live dashboards.",
        result: "About 5 hours a week of manual reporting gone. Results are visible in real time.",
        metric: { value: "5 hrs", label: "saved / week" },
      },
    ],
    tags: ["RAG", "Vector DBs", "OpenAI SDK", "PyTorch", "AWS", "Docker"],
    projects: [
      {
        title: "LLM-Based RAG Pipelines for Semantic Search & Knowledge Retrieval",
        objective:
          "Design and deploy retrieval-augmented generation (RAG) pipelines to enable fast semantic search and knowledge retrieval across large unstructured datasets.",
        businessImpact:
          "Enabled the company and its partners to quickly surface relevant information from vast data sources, significantly reducing manual research time and improving decision-making speed.",
        methodology:
          "Built end-to-end RAG pipelines using FAISS and Pinecone vector stores for efficient similarity search. Integrated embedding models for semantic representation and leveraged PyTorch for model fine-tuning and inference optimization.",
        tools: "Python, PyTorch, FAISS, Pinecone, LangChain, OpenAI API, Embedding Models",
        results:
          "Delivered production-ready RAG pipelines that enabled fast, accurate semantic search and knowledge retrieval, forming a core capability for the platform's data intelligence offerings.",
      },
      {
        title: "ML Model Management & Unstructured Data Standardization",
        objective:
          "Manage ML models and GPU clusters while extracting and standardizing unstructured data from diverse sources to improve dataset quality and downstream model performance.",
        businessImpact:
          "Improved the reliability and consistency of training data across the platform, directly enhancing model accuracy and reducing preprocessing overhead for downstream tasks.",
        methodology:
          "Managed ML model lifecycles and GPU cluster allocation for training and inference workloads. Built data extraction pipelines to pull and standardize unstructured data from APIs, SQL databases, CSVs, PDFs, and scraped web text into clean, model-ready formats.",
        tools: "Python, SQL, PyTorch, GPU Clusters, pandas, BeautifulSoup, PyMuPDF",
        results:
          "Established a robust data standardization pipeline that improved dataset quality and consistency, leading to measurable gains in downstream model performance.",
      },
      {
        title: "Automated ML Workflows with Real-Time Monitoring Dashboards",
        objective:
          "Automate end-to-end ML workflows by streaming model outputs to cloud storage and displaying them through live dashboards for real-time monitoring and stakeholder visibility.",
        businessImpact:
          "Gave stakeholders real-time visibility into model performance and outputs, enabling faster iteration cycles and data-driven decision-making without requiring technical expertise.",
        methodology:
          "Designed automated pipelines that streamed ML model outputs directly to AWS S3. Built monitoring dashboards using AWS Amplify to visualize results in real time, providing stakeholders with an accessible interface for tracking model performance and outputs.",
        tools: "Python, AWS S3, AWS Amplify, Boto3, ML Pipelines",
        results:
          "Delivered an automated workflow that eliminated manual reporting, enabled real-time model output monitoring, and improved stakeholder engagement with ML results.",
      },
    ],
  },
  {
    id: "pgw",
    company: "Philadelphia Gas Works",
    role: "Data Scientist",
    period: "May 2024 - Dec 2024",
    startDate: "May 2024",
    endDate: "Dec 2024",
    logo: "/assets/pgw.jpeg",
    description:
      "As the sole Data Science intern of the customer programs department, my roles primarily involved developing predictive models and conducting statistical analyses on PGW's customer data. My responsibilities spanned forecasting energy burdens, monthly customer counts, evaluating the impact of campaigns and informing data-driven communication strategies. I delivered numerous projects, each involving collaboration with cross-functional teams, understanding their requirements, gathering useful data and providing actionable insights and recommendations to stakeholders.",
    summary:
      "Sole data scientist in customer programs, forecasting enrollment and energy burden.",
    highlights: [
      {
        text: "Gave program budgets a reliable monthly enrollment forecast",
        problem: "Assistance-program budgets were planned without a reliable enrollment forecast.",
        built: "A Prophet time-series model that captures seasonality and external factors.",
        result: "Under 8% error (MAPE). Used in monthly meetings to set discount-program budgets.",
        image: "/assets/pgw_prophet.png",
        metric: { value: "<8%", label: "forecast error" },
      },
      {
        text: "Found what drives assistance sign-ups across the low-income customer base",
        problem: "Sign-ups for financial assistance were low, and nobody knew why.",
        built: "Exploratory analysis of 100,000+ customer records in Python, SQL and Tableau.",
        result: "Showed that age and assistance type drive participation, which led to a customer survey.",
        image: "/assets/pgw_ebh_analytsis.jpeg",
        metric: { value: "100K+", label: "customers analysed" },
      },
      {
        text: "Reshaped outreach campaigns with a customer survey that exposed failing channels",
        problem: "Many eligible customers didn't know the assistance programs existed.",
        built: "A 900-customer survey with Bellomy Research, joined with customer data.",
        result: "Found the channels that failed and what each group preferred. Redesigned outreach lifted response by 8%.",
        metric: { value: "+8%", label: "outreach response" },
      },
      {
        text: "Reached eligible customers before they fell behind on bills, using city government data",
        problem: "Eligible low-income customers were only found after they struggled to pay.",
        built: "Matched city government datasets against PGW customer records.",
        result: "25K new leads for targeted outreach about programs they qualify for.",
        metric: { value: "25K", label: "new leads found" },
      },
      {
        text: "Showed teams where customers dropped out of recertification, with Tableau dashboards",
        outcome: "drop-off mapped",
        problem: "No clear view of energy burden, or where customers dropped out of recertification.",
        built: "Interactive dashboards with energy-burden forecasts and stage-by-stage drop-off.",
        result: "Teams could see the worst drop-off stages and plan for upcoming recertifications.",
        image: "/assets/pgw_energy.jpeg",
      },
    ],
    tags: ["Python", "Prophet", "pandas", "NumPy", "Matplotlib", "Seaborn", "SQL", "Tableau"],
    projects: [
      {
        title:
          "Monthly Customer Enrollment Forecasting Using Time-Series Analysis",
        objective:
          "To develop a model to help with budgeting and resource allocation by forecasting the monthly number of customers enrolling in specific programs.",
        businessImpact:
          "The model provided a reliable way to predict monthly enrollments, enabling the organization to plan budgets, allocate resources more effectively, and optimize programs. By accounting for seasonality and external factors, it significantly improved the accuracy of quarterly forecasts and supported smarter decision-making.",
        methodology:
          "I started with exploratory data analysis (EDA) in Python to identify trends, seasonal patterns, and external factors influencing enrollments. After cleaning and preprocessing the data, I used the Prophet time series model to capture seasonality, achieving a mean absolute percentage error (MAPE) of less than 8%. I fine-tuned the model iteratively by adjusting hyperparameters and incorporating external regressors for improved accuracy.",
        tools:
          "I cleaned and preprocessed the data using Python and SQL, then developed the model in Python. The final results were delivered through an interactive Excel dashboard, providing easy access and usability.",
        challenges:
          "The most challenging aspect of the project was building the model. I addressed this by conducting extensive research, experimenting with various models, and fine-tuning them iteratively to optimize performance and ensure the best results.",
        results:
          "The model was well-received by the team for its accuracy, accessibility, and ability to incorporate external factors into projections. These projections were reviewed during monthly meetings to evaluate customer growth and optimize budget allocation for discount programs.",
        image: "/assets/pgw_prophet.png",
      },
      {
        title: "Analysis of Low-Income Customer Behavior",
        objective:
          "The company wanted to analyze the effectiveness and participation rates of various financial assistance programs and identify the major factors affecting these participation rates.",
        businessImpact:
          "The analysis helped the organization gain a deeper understanding of its low-income customer base and address critical business questions, such as identifying factors affecting participation rates, evaluating the effectiveness of existing communication strategies, uncovering barriers to program engagement, and determining correlations between demographic or behavioral patterns and program participation.",
        methodology:
          "I conducted exploratory data analysis (EDA) on a dataset of over 100,000 customers, utilizing pivot tables, scatter plots, histograms, and data grouping to uncover patterns and trends. Correlation analysis was performed to identify key relationships between demographic factors and program participation rates. The data was cleaned and preprocessed in Python, with insights visualized in Tableau.",
        tools:
          "I utilized Python and SQL for data cleaning and preprocessing, with analysis and visualizations created in Tableau.",
        challenges:
          "Cleaning and merging data from multiple sources was a key challenge, which I effectively addressed using Python's pandas library.",
        results:
          "The analysis revealed various factors, such as age and assistance type, that affected participation rates. It also raised new questions about whether current outreach methods were effective, forming the basis for a survey conducted among customers to explore similar questions.",
        image: "/assets/pgw_ebh_analytsis.jpeg",
      },
      {
        title:
          "Integrating City Government Datasets to Identify Potential Candidates for Financial Assistance Programs",
        objective:
          "As an intern, one of my tasks was to research publicly available datasets that could help identify potential customers for financial assistance programs.",
        businessImpact:
          "This initiative ensured early recognition of low-income customers, enabling better financial aid distribution, reducing payment delinquencies, and optimizing the utilization of government-supported program budgets.",
        methodology:
          "I researched publicly available datasets from sources like the Census and OpenDataPhilly. Using these sources, performed EDA on these sources to locate low-income housing locations and identify potential customers for targeted outreach.",
        tools:
          "I preprocessed the data using Python to standardize and align it with the company's formatting before merging it with our customer data.",
        challenges:
          "The main challenge was identifying publicly available datasets that addressed key organizational issues while ensuring data quality. I tackled this by prioritizing the organization's challenges, researching datasets relevant to the top problems, and focusing on government-provided or well-documented data to maintain quality standards.",
        results:
          "I delivered a list of potential leads for low-income programs, enabling the team to execute targeted outreach campaigns and inform customers about financial assistance programs they might qualify for.",
      },
      {
        title: "Energy Burden Forecasting and Analysis",
        objective:
          "The purpose of this project was to identify disparities in energy usage and energy burden between customer programs, forecast future burdens, and provide actionable insights through a user-friendly dashboard.",
        businessImpact:
          "This tool provided a deeper understanding of customer energy usage, helping the organization reduce operational inefficiencies, enhance program performance, and better support customers with high energy burdens.",
        methodology:
          "I integrated city-provided property assessment data with customer energy usage records using SQL, enabling an analysis of energy consumption alongside housing attributes such as construction year, living area, and building conditions.",
        tools:
          "I developed an interactive Tableau dashboard to visualize energy usage trends across customer programs. The dashboard provided detailed comparisons based on housing attributes like construction year and living area. Additionally, I incorporated a feature to estimate energy burden using historical averages, total customer counts, and customizable group definitions for tailored analysis.",
        challenges:
          "The biggest challenge was creating an interactive Tableau dashboard that directly addressed business needs while allowing users the flexibility to explore the data further. I overcame this by studying effective dashboard designs, collaborating closely with senior team members to understand stakeholder priorities, and organizing the dashboard into clear, functional sections.",
        results:
          "I created a comprehensive Tableau dashboard that offered insights into energy usage patterns, facilitated comparisons between customer programs, and provided forecasting capabilities for energy burden, significantly improving program analysis and decision-making.",
        image: "/assets/pgw_energy.jpeg",
      },
      {
        title: "Survey to Explore Financial Assistance Barriers",
        objective:
          "Previous analysis revealed age as a key factor affecting participation rates in financial assistance programs. To further explore this and address broader questions surrounding low participation rates, I conducted a survey to assess program awareness, effectiveness, and the impact of various factors on engagement.",
        businessImpact:
          "The survey provided critical insights into customer perceptions of financial assistance programs, the effectiveness of existing outreach campaigns, and areas for improvement. By addressing key business questions, it enabled the organization to refine awareness efforts, enhance program engagement, and optimize communication strategies to better meet customer needs.",
        methodology:
          "I spearheaded the survey with the help of Bellomy Research among 900 customers. The survey posed questions related to program awareness, preferred communication methods, customer satisfaction, and other relevant topics.",
        tools:
          "I merged the survey responses with customer data using Excel and derived analytical insights using Tableau and Python.",
        challenges:
          "Formatting the survey responses for analysis was a significant hurdle, particularly because much of the data was free text. I addressed this by using Excel and Python to preprocess and organize the responses into a structured format, ensuring they were ready for analysis.",
        results:
          "The analysis identified ineffective communication channels and highlighted preferred outreach methods for different customer groups. These findings enabled the organization to refine awareness campaigns, introduce new outreach strategies, and improve overall program engagement and reach.",
      },
      {
        title:
          "Analysing the Effectiveness of the Recertification Strategy",
        objective:
          "The objective of this project was to analyze the annual recertification process required for customers to remain enrolled in low-income programs, identify stages with the highest drop-off rates, assess its effectiveness, and provide insights to help the organization strategize and forecast future customer retention.",
        businessImpact:
          "The analysis provided a deeper understanding of the recertification process, helping the organization reduce customer attrition, improve the efficiency of their programs, and better anticipate recertification volumes to allocate resources effectively.",
        methodology:
          "Data preprocessing was done using SQL and data visualization was done using Tableau. Developed a dashboard to track customer retention through each stage, identify drop-off points, and visualize future recertifications.",
        tools:
          "I merged the survey responses with customer data using Excel and derived analytical insights using Tableau and Python.",
        challenges:
          "The biggest challenge was visualizing the recertification process, as its 45-day timeline varied for each customer, making it difficult to showcase monthly drop-offs. Unclean data further complicated the task. I addressed this by performing data aggregation and grouping customers by their stage and remaining days in the process, enabling clear and interpretable visualizations that highlighted monthly drop-offs effectively.",
        results:
          "The dashboard helped in identifying stages that faced the most drop-off thus improving the overall process, it also provided details about upcoming recertifications helping the organization in better planning.",
      },
    ],
  },
  {
    id: "jio",
    company: "Reliance Jio Infocomm LTD",
    role: "Solutions Architect",
    period: "Nov 2020 - Jul 2023",
    startDate: "Nov 2020",
    endDate: "Jul 2023",
    logo: "/assets/jio.jpeg",
    description:
      "I was part of the Design and Architecture team at the company, where I played a pivotal role in developing system designs and architectures based on business requirements. Some of the systems I designed include an online SIM ordering and delivery system, an improved JioPhone sales system, the integration of new telecom regions into the existing architecture, and more. I also oversaw the delivery of these designs, which involved regular meetings with various development teams and resolving any issues that arose until deployment in production. In addition to system design, I developed Python tools for the team to streamline various tasks and reduce issue analysis time.",
    summary:
      "Designed telecom systems for India's largest carrier, from spec to production.",
    highlights: [
      {
        text: "Launched doorstep SIM delivery and activation ahead of every other carrier, as its architect",
        problem: "Customers had to visit a store to get and activate a SIM.",
        built: "End-to-end design for online ordering, doorstep delivery and face-match fraud checks. Presented to 500+ stakeholders.",
        result: "Launched ahead of every other carrier, the first service of its kind.",
        image: "/assets/jio_skyc.jpeg",
        metric: { value: "1st", label: "to market" },
      },
      {
        text: "Cut audit penalties with Python tools that catch faulty invoices automatically",
        problem: "Defective invoices were slipping through and triggering audit penalties.",
        built: "Python tools that pull and check data from invoice PDFs automatically.",
        result: "90% of defective bills caught, cutting penalty costs and analysis time.",
        metric: { value: "90%", label: "faulty invoices caught" },
      },
      {
        text: "Standardised every customer-acquisition campaign on one coupon platform I designed",
        outcome: "one platform",
        problem: "Each campaign handled coupons its own way, with no shared history.",
        built: "A central system to generate, validate and track coupons across campaigns.",
        result: "Standard workflows and less complexity for teams in the field.",
        image: "/assets/jio_coupon.jpeg",
      },
      {
        text: "Opened JioPhone sales to younger customers with automated ID verification",
        outcome: "new customer segment",
        problem: "The sales system had no way to verify and onboard younger customers.",
        built: "Image-recognition ID checks (Hyperverge) built into the JioPhone sales flow.",
        result: "JioPhone remains a key revenue line, especially in rural markets.",
        image: "/assets/jio_jiophone.jpeg",
      },
    ],
    tags: ["System design", "Python", "FastAPI", "SOAP", "Postman", "Tableau"],
    projects: [
      {
        title:
          "On-Demand SIM Activation and Doorstep Delivery System",
        objective:
          "The company wanted a system that would allow users to order an activated SIM card directly from the company website or mobile app and have it delivered to their doorstep.",
        businessImpact:
          "This system aimed to increase the reach of our products and make it easier for customers to place orders. As no similar system was available in the market at the time, it gave our product a competitive advantage.",
        methodology:
          "Researched competitor solutions to identify shortcomings and customer-preferred workflows, guiding improvements in system design. Collaborated with development teams to assess available APIs and system integrations. After extensive brainstorming, designed a secure, end-to-end system that adhered to data privacy and security guidelines. Integrated advanced computer vision models for fraud prevention using face detection. Presented the system architecture to over 500 stakeholders and actively oversaw development and deployment, providing continuous support to resolve issues and ensure a smooth rollout.",
        tools:
          "I used SOAP UI and Postman to test APIs across existing systems, ensuring functionality and reliability. SQL was utilized to query databases and validate data flow, ensuring consistency and accuracy. For issue tracking and management, I leveraged Azure DevOps, streamlining debugging and collaboration across teams.",
        challenges:
          "One of the main challenges was the scale of the project and the number of stakeholders involved. Designing a solution that met everyone's requirements was difficult. We addressed this by holding regular meetings with different teams to provide constant updates on the system and gather feedback.",
        results:
          "The system was deployed in record time, ahead of any other telecom provider, making our company the first to offer such a service at the time.",
        image: "/assets/jio_skyc.jpeg",
        link: {
          url: "https://www.jio.com/selfcare/selfkyc/",
          text: "View Live System",
        },
      },
      {
        title: "Central Coupon Management System",
        objective:
          "The organization ran multiple campaigns to onboard customers with various coupons and discount vouchers but lacked a central system to manage them, making it difficult to access historical data or use existing APIs.",
        businessImpact:
          "A centralized system would standardize campaign management, reducing complexity and ensuring consistency across all campaigns. It would also simplify coupon generation, management, and validation for on-field employees for all campaigns.",
        methodology:
          "I conducted a technical analysis of historical campaigns to identify commonalities in API structures, coupon generation mechanisms, and data handling. Leveraging existing APIs, I designed a scalable system that could manage past campaigns while seamlessly integrating new ones.",
        tools:
          "I used Soap and Postman to test and design APIs. SQL was used to do data validation and testing.",
        challenges:
          "The biggest challenge was analyzing historical campaigns and consolidating diverse coupon generation systems into a unified framework. Each campaign had its own technical flow, APIs, and validation mechanisms, requiring extensive research to identify commonalities and standardize processes.",
        results:
          "The result of this project was the successful development of a centralized campaign management system that streamlined coupon generation, validation, and tracking across all customer acquisition campaigns. The system standardized workflows, reducing operational complexity.",
        image: "/assets/jio_coupon.jpeg",
      },
      {
        title: "Python Programs for Operational Efficiency",
        objective:
          "I identified several areas within the company that could be improved through Python automation, such as reducing penalties from faulty invoices and addressing data extraction issues while fixing bugs.",
        businessImpact:
          "The Python-based programs significantly enhanced efficiency by automating data extraction from invoices and PDFs, reducing manual effort and analysis time. The software also identified defective invoices, minimizing penalties from external audits and improving compliance.",
        methodology:
          "The approach focused on identifying repetitive tasks that consumed significant time for the team and determining whether a software solution could perform them more efficiently. After developing the tools, I presented them to the team, provided thorough documentation on their usage, and included guidelines for future modifications.",
        tools:
          "The tools were developed in Python, with Azure DevOps used for version control. Since the primary focus was working with PDF - extracting data and storing it in a structured format, libraries such as OpenCV, tabula-py, and PyMuPDF were utilized.",
        results:
          "The program detected 90% of defective bills, significantly reducing penalty costs for the company. It also enabled efficient extraction of text and image data from invoice PDFs, cutting analysis time for the testing team.",
      },
      {
        title:
          "Youth Customer Onboarding and JioPhone Sales Integration",
        objective:
          "The organization wanted to improve the accessibility of our services and our products like JioPhone by introducing them to younger demographics. The current system didn't have proper checks in place to cater to such needs.",
        businessImpact:
          "Since JioPhone was a product that was extensively used in rural areas, such a system would increase the reach of an already popular product.",
        methodology:
          "I integrated the existing system with image recognition technology using Hyperverge to authenticate younger customers through valid identity documents. Additionally, I maintained and updated the JioPhone sales system to ensure it remained aligned with our other workflows.",
        tools:
          "I primarily used Visio and UML to visualize the system architecture and data flow. For data validation and testing, I utilized SQL, Postman, and SOAP.",
        challenges:
          "Understanding the JioPhone system was challenging due to its complexity and age. To overcome this, I thoroughly reviewed the available documentation, sought guidance from senior team members, and conducted extensive testing of the system and its API calls.",
        results:
          "The system and the product are still an integral part of the company's revenue and are crucial, especially among aged and rural customers.",
        image: "/assets/jio_jiophone.jpeg",
        link: {
          url: "https://www.jio.com/en-in/jiophone",
          text: "View JioPhone",
        },
      },
    ],
  },
];
