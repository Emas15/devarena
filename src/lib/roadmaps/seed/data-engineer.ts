import type { SeedRoadmap } from "../types";

export const dataEngineerRoadmap: SeedRoadmap = {
  slug: "data-engineer",
  title: "Data Engineer Journey",
  role_name: "Data Engineer",
  category: "Data and AI",
  summary:
    "Python, SQL, Spark, Kafka, Airflow, and warehouses — curated free docs plus specific paid paths (~8 months at ~8 hrs/week).",
  overview: {
    whatTheyDo:
      "Data engineers design and run systems that move, transform, and store data so analysts, scientists, and products can trust it.",
    problemsSolved:
      "Broken pipelines, inconsistent schemas, slow warehouse queries, late events, and the gap between raw sources and trustworthy tables.",
    typicalDay:
      "Reviewing failed DAGs, improving SQL/Spark jobs, modeling warehouse tables, aligning on data contracts, hardening monitoring and backfills.",
    employers:
      "Tech, fintech, e-commerce, healthcare, media, consulting, and any org running a modern data stack or lakehouse.",
    fundamentalSkills: [
      "Python",
      "SQL",
      "Data modeling",
      "ETL/ELT",
      "Distributed processing",
      "Cloud data services",
      "Orchestration",
      "Data quality",
    ],
  },
  prerequisites: [
    {
      title: "Basic programming comfort",
      description:
        "Ability to write simple scripts, use variables, loops, and functions. Prior Python helps but is not required.",
    },
    {
      title: "Computer literacy",
      description:
        "Comfort with files, installing software, and using a terminal.",
    },
  ],
  difficulty: "beginner",
  estimated_months: 10,
  stages: [
    {
      title: "Python & Git trailhead",
      description:
        "Coding foundation every data engineer needs: Python, scripting, and version control.",
      why_it_matters:
        "Pipelines are software. Strong fundamentals make every later camp faster and safer.",
      topics: [
        {
          title: "Python for data work",
          description:
            "Syntax, data structures, file I/O, virtualenvs, and readable modules for data scripts.",
          why_it_matters:
            "Python is the default language for ETL, Airflow, Spark jobs, and cloud SDKs.",
          project_ideas: [
            "CSV cleaner that validates columns and writes partitioned JSON/Parquet-like output",
            "CLI that pulls a public API and saves normalized records with logging",
          ],
          resources: [
            {
              title: "Python 3 Official Tutorial",
              url: "https://docs.python.org/3/tutorial/",
              platform: "docs.python.org",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Python for Everybody",
              url: "https://www.py4e.com/",
              platform: "py4e.com",
              difficulty: "beginner",
              is_free: true,
              resource_type: "course",
            },
            {
              title: "DataCamp — Data Engineer with Python career track",
              url: "https://www.datacamp.com/tracks/data-engineer-with-python",
              platform: "DataCamp",
              difficulty: "beginner",
              is_free: false,
              price: "Paid",
              last_verified: "2026-11-30",
              resource_type: "course",
            },
          ],
        },
        {
          title: "Git & reproducible projects",
          description:
            "Repos, branches, PRs, requirements/lockfiles, and project hygiene for data repos.",
          why_it_matters:
            "Teams will not trust pipeline code they cannot review and reproduce.",
          project_ideas: [
            "Open-source-style data-utils repo with CI and README",
            "Reproduce a classmate’s ETL from a locked requirements file",
          ],
          resources: [
            {
              title: "Pro Git Book",
              url: "https://git-scm.com/book/en/v2",
              platform: "git-scm.com",
              difficulty: "beginner",
              is_free: true,
              resource_type: "book",
            },
            {
              title: "GitHub Skills",
              url: "https://skills.github.com/",
              platform: "GitHub",
              difficulty: "beginner",
              is_free: true,
              resource_type: "course",
            },
            {
              title: "Git Complete: The definitive, step-by-step guide (Udemy)",
              url: "https://www.udemy.com/course/git-complete/",
              platform: "Udemy",
              difficulty: "beginner",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "SQL fluency ridge",
      description:
        "Analytical SQL you will write every week — joins, windows, CTEs, and query taste.",
      why_it_matters:
        "SQL is the universal language of data teams — weak SQL caps every other skill.",
      topics: [
        {
          title: "Analytical SQL",
          description:
            "Joins, window functions, CTEs, aggregations, and performance-minded querying.",
          why_it_matters:
            "You will write SQL every week for debugging, modeling, and stakeholder asks.",
          project_ideas: [
            "Cohort retention analysis from a public e-commerce dataset",
            "Rewrite nested subqueries into readable CTEs with window metrics",
          ],
          resources: [
            {
              title: "Mode SQL Tutorial",
              url: "https://mode.com/sql-tutorial/",
              platform: "Mode",
              difficulty: "beginner",
              is_free: true,
              resource_type: "tutorial",
            },
            {
              title: "PostgreSQL Docs — Queries",
              url: "https://www.postgresql.org/docs/current/queries.html",
              platform: "PostgreSQL",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Mode Analytics — SQL Tutorial",
              url: "https://mode.com/sql-tutorial/",
              platform: "Mode",
              difficulty: "intermediate",
              is_free: true,
              price: "Free",
              last_verified: "2026-11-30",
              resource_type: "tutorial",
            },
          ],
        },
      ],
    },
    {
      title: "Warehouse modeling valley",
      description:
        "Facts, dimensions, SCDs, and mart design analysts can actually trust.",
      why_it_matters:
        "Good models make analytics cheap; bad models make every dashboard a fight.",
      topics: [
        {
          title: "Dimensional modeling & warehouses",
          description:
            "Facts, dimensions, slowly changing dimensions, star/snowflake, and ELT mindset.",
          why_it_matters:
            "Schema design is the product of analytics engineering.",
          project_ideas: [
            "Star schema for orders/customers/products with SCD Type 2 on customers",
            "dbt-style staging → marts project with tests on uniqueness/not-null",
          ],
          resources: [
            {
              title: "dbt Learn",
              url: "https://docs.getdbt.com/guides",
              platform: "dbt",
              difficulty: "beginner",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "The Data Warehouse Toolkit concepts (Kimball overview)",
              url: "https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/",
              platform: "Kimball Group",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "article",
            },
            {
              title: "Analytics Engineering with dbt (paid bootcamp options)",
              url: "https://www.datacamp.com/tracks/analytics-engineer-with-dbt",
              platform: "DataCamp",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "Pipelines & orchestration ridge",
      description:
        "Batch ETL/ELT, orchestration, and operational habits for pipelines that must run daily.",
      why_it_matters:
        "Data engineering value shows up when jobs are reliable, monitored, and recoverable.",
      topics: [
        {
          title: "ETL/ELT patterns",
          description:
            "Extract, load, transform tradeoffs, idempotency, partitioning, and backfills.",
          why_it_matters:
            "Fragile one-off scripts do not survive production calendars.",
          project_ideas: [
            "Idempotent daily ingest from a public API into Postgres + marts",
            "Backfill script that safely reprocesses a date range",
          ],
          resources: [
            {
              title: "Airflow Concepts",
              url: "https://airflow.apache.org/docs/apache-airflow/stable/concepts/index.html",
              platform: "Apache Airflow",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Prefect Docs",
              url: "https://docs.prefect.io/",
              platform: "Prefect",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "DataTalksClub — Data Engineering Zoomcamp",
              url: "https://github.com/DataTalksClub/data-engineering-zoomcamp",
              platform: "DataTalksClub",
              difficulty: "intermediate",
              is_free: true,
              price: "Free",
              last_verified: "2026-11-30",
              resource_type: "course",
            },
            {
              title: "Coursera — Google Cloud Data Engineering Professional Certificate",
              url: "https://www.coursera.org/professional-certificates/gcp-data-engineering",
              platform: "Coursera",
              difficulty: "intermediate",
              is_free: false,
              price: "Paid",
              last_verified: "2026-11-30",
              resource_type: "course",
            },
          ],
        },
        {
          title: "Orchestration with Airflow/Prefect",
          description:
            "DAGs/flows, sensors, retries, SLAs, and local-to-cloud deployment basics.",
          why_it_matters:
            "Orchestrators are how teams schedule and observe data work at scale.",
          project_ideas: [
            "Airflow DAG with extract → transform → load and Slack failure alert",
            "Prefect flow with retries and a deployment to a free cloud tier",
          ],
          resources: [
            {
              title: "Airflow Tutorials",
              url: "https://airflow.apache.org/docs/apache-airflow/stable/tutorial/index.html",
              platform: "Apache Airflow",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "tutorial",
            },
            {
              title: "Astronomer Academy / Airflow courses",
              url: "https://www.astronomer.io/learn/",
              platform: "Astronomer",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "Spark & streaming canyon",
      description:
        "Distributed batch with Spark and event streams with Kafka for larger volumes.",
      why_it_matters:
        "When data outgrows a single machine, these tools become the default interview and job stack.",
      topics: [
        {
          title: "Apache Spark for transformations",
          description:
            "DataFrames, partitions, shuffles, joins, and writing to lake/warehouse formats.",
          why_it_matters:
            "Spark remains a core skill for big-data batch and lakehouse shops.",
          project_ideas: [
            "Spark job that cleans logs and writes partitioned Parquet",
            "Join + aggregate pipeline with an EXPLAIN-style performance write-up",
          ],
          resources: [
            {
              title: "Spark SQL Guide",
              url: "https://spark.apache.org/docs/latest/sql-programming-guide.html",
              platform: "Apache Spark",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Databricks Academy (free + paid)",
              url: "https://www.databricks.com/learn/training/home",
              platform: "Databricks",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "course",
            },
            {
              title: "Spark Performance Tuning courses (Databricks/Udemy)",
              url: "https://www.databricks.com/learn/training/home",
              platform: "Databricks",
              difficulty: "advanced",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "Kafka & streaming basics",
          description:
            "Topics, consumer groups, exactly-once myths, and stream → table patterns.",
          why_it_matters:
            "Event-driven products need engineers who can land streams safely.",
          project_ideas: [
            "Local Kafka producer/consumer that lands events into Postgres",
            "Simple stream aggregation with watermarking notes",
          ],
          resources: [
            {
              title: "Apache Kafka Documentation",
              url: "https://kafka.apache.org/documentation/",
              platform: "Apache Kafka",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Confluent Developer courses",
              url: "https://developer.confluent.io/courses/",
              platform: "Confluent",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "course",
            },
            {
              title: "Confluent Certified Developer prep (paid exam path)",
              url: "https://www.confluent.io/certification/",
              platform: "Confluent",
              difficulty: "advanced",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "Cloud data platforms camp",
      description:
        "Warehouses, lakes, and managed cloud services used in modern data stacks.",
      why_it_matters:
        "Most jobs assume Snowflake/BigQuery/Redshift or a lakehouse on cloud object storage.",
      topics: [
        {
          title: "Cloud warehouses & object storage",
          description:
            "S3/GCS, BigQuery/Snowflake/Redshift mental models, cost, and loading patterns.",
          why_it_matters:
            "Cloud is where production data lives — local-only skills do not transfer.",
          project_ideas: [
            "Load public data to BigQuery/Snowflake free tier and build 3 marts",
            "Cost-aware design: partition/cluster choices documented in a README",
          ],
          resources: [
            {
              title: "BigQuery Docs",
              url: "https://cloud.google.com/bigquery/docs",
              platform: "Google Cloud",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Snowflake Quickstarts",
              url: "https://quickstarts.snowflake.com/",
              platform: "Snowflake",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "tutorial",
            },
            {
              title: "Snowflake Hands-on Essentials (free) + paid cert",
              url: "https://learn.snowflake.com/",
              platform: "Snowflake",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "Data quality & observability",
          description:
            "Tests, freshness, anomalies, lineage, and contracts with producers/consumers.",
          why_it_matters:
            "Trusted data is the product — pipelines without quality are liabilities.",
          project_ideas: [
            "Great Expectations or dbt tests on critical marts with failing CI",
            "Freshness dashboard + alert when a DAG misses SLA",
          ],
          resources: [
            {
              title: "Great Expectations Docs",
              url: "https://docs.greatexpectations.io/",
              platform: "Great Expectations",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Elementary / Monte Carlo learning resources",
              url: "https://docs.elementary-data.com/",
              platform: "Elementary",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "documentation",
            },
            {
              title: "Data Quality Fundamentals (O'Reilly / paid)",
              url: "https://www.oreilly.com/library/view/data-quality-fundamentals/9781098112035/",
              platform: "O'Reilly",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
      ],
    },
    {
      title: "Portfolio & career gate",
      description:
        "End-to-end projects and interview prep that prove you can own a data platform slice.",
      why_it_matters:
        "Hiring managers look for working pipelines, models, and clear tradeoff write-ups.",
      topics: [
        {
          title: "Capstone data platform",
          description:
            "Ingest → orchestrate → model → expose trusted tables with docs and tests.",
          why_it_matters:
            "One strong end-to-end project beats ten unfinished notebooks.",
          project_ideas: [
            "Public API → Airflow → warehouse → dbt marts → dashboard-ready tables",
            "Streaming lite: Kafka → processor → warehouse with late-data notes",
          ],
          resources: [
            {
              title: "DataTalksClub Projects",
              url: "https://github.com/DataTalksClub/data-engineering-zoomcamp",
              platform: "DataTalksClub",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "course",
            },
            {
              title: "Udacity Data Engineering Nanodegree",
              url: "https://www.udacity.com/course/data-engineer-nanodegree--nd027",
              platform: "Udacity",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
        {
          title: "Data engineer interviews",
          description:
            "SQL drills, Python scripting, pipeline design, and cloud architecture questions.",
          why_it_matters:
            "Interviews stress SQL + design more than tool trivia.",
          project_ideas: [
            "Timed SQL sheet (window + joins) with published solutions",
            "Whiteboard a CDC pipeline and record your tradeoffs",
          ],
          resources: [
            {
              title: "DataLemur SQL Interview Questions",
              url: "https://datalemur.com/",
              platform: "DataLemur",
              difficulty: "intermediate",
              is_free: true,
              resource_type: "practice",
            },
            {
              title: "Interview Query / StrataScratch (paid tiers)",
              url: "https://www.interviewquery.com/",
              platform: "Interview Query",
              difficulty: "intermediate",
              is_free: false,
              resource_type: "course",
            },
          ],
        },
      ],
    },
  ],
};
