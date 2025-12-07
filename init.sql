--
-- PostgreSQL database dump
--

\restrict YjLZW3cPcr0XwIVNFX005eHJtT5CyIQeYqYdQir5vp5Hx3Q5EWKRlcQ1fJjFNLi

-- Dumped from database version 17.6 (Debian 17.6-0+deb13u1)
-- Dumped by pg_dump version 17.6 (Debian 17.6-0+deb13u1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: update_agenda_updated_at_column(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.update_agenda_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.update_agenda_updated_at_column() OWNER TO postgres;

--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.update_updated_at_column() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: agenda_files; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.agenda_files (
    id integer NOT NULL,
    agenda_id integer,
    file_name character varying(255) NOT NULL,
    file_path character varying(500) NOT NULL,
    file_size bigint,
    file_type character varying(255),
    uploaded_by character varying(50) NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    is_active boolean DEFAULT true,
    deleted_at timestamp without time zone
);


ALTER TABLE public.agenda_files OWNER TO postgres;

--
-- Name: agenda_files_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.agenda_files_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.agenda_files_id_seq OWNER TO postgres;

--
-- Name: agenda_files_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.agenda_files_id_seq OWNED BY public.agenda_files.id;


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audit_logs (
    id integer NOT NULL,
    username character varying(50),
    actiontype character varying(50),
    table_name character varying(50),
    record_id integer,
    old_values jsonb,
    new_values jsonb,
    reason text,
    ip_address character varying(45),
    action character varying(50),
    created_at timestamp without time zone DEFAULT now(),
    resource_type character varying(100),
    resource_id integer,
    user_id integer,
    user_agent text,
    description text,
    details character varying(255)
);


ALTER TABLE public.audit_logs OWNER TO postgres;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.audit_logs_id_seq OWNER TO postgres;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: meeting_agendas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.meeting_agendas (
    id integer NOT NULL,
    meeting_number character varying(50) NOT NULL,
    agenda_number character varying(255) NOT NULL,
    agenda_topic character varying(500) NOT NULL,
    agenda_type character varying(20) NOT NULL,
    submitting_department character varying(200) NOT NULL,
    description text,
    file_path character varying(500),
    file_size integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by character varying(50),
    is_active boolean DEFAULT true,
    deleted_at timestamp without time zone,
    updated_by character varying(255)
);


ALTER TABLE public.meeting_agendas OWNER TO postgres;

--
-- Name: meeting_agendas_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.meeting_agendas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.meeting_agendas_id_seq OWNER TO postgres;

--
-- Name: meeting_agendas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.meeting_agendas_id_seq OWNED BY public.meeting_agendas.id;


--
-- Name: meeting_files; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.meeting_files (
    id integer NOT NULL,
    meeting_id integer,
    file_name character varying(255) NOT NULL,
    file_path character varying(500) NOT NULL,
    file_size bigint,
    file_type character varying(255),
    uploaded_by character varying(50) NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.meeting_files OWNER TO postgres;

--
-- Name: meeting_files_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.meeting_files_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.meeting_files_id_seq OWNER TO postgres;

--
-- Name: meeting_files_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.meeting_files_id_seq OWNED BY public.meeting_files.id;


--
-- Name: meeting_reports; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.meeting_reports (
    id integer NOT NULL,
    meeting_number character varying(50) NOT NULL,
    meeting_title character varying(500) NOT NULL,
    meeting_date date NOT NULL,
    meeting_time time without time zone,
    location character varying(300),
    department character varying(200),
    file_path character varying(500),
    file_size integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by character varying(50),
    updated_by integer,
    is_active boolean DEFAULT true,
    deleted_at timestamp without time zone
);


ALTER TABLE public.meeting_reports OWNER TO postgres;

--
-- Name: meeting_reports_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.meeting_reports_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.meeting_reports_id_seq OWNER TO postgres;

--
-- Name: meeting_reports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.meeting_reports_id_seq OWNED BY public.meeting_reports.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying(50) NOT NULL,
    role character varying(20) NOT NULL,
    department character varying(100),
    created_at timestamp without time zone DEFAULT now(),
    is_active boolean DEFAULT true,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY (ARRAY[('secretary'::character varying)::text, ('manager'::character varying)::text])))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: agenda_files id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.agenda_files ALTER COLUMN id SET DEFAULT nextval('public.agenda_files_id_seq'::regclass);


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Name: meeting_agendas id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meeting_agendas ALTER COLUMN id SET DEFAULT nextval('public.meeting_agendas_id_seq'::regclass);


--
-- Name: meeting_files id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meeting_files ALTER COLUMN id SET DEFAULT nextval('public.meeting_files_id_seq'::regclass);


--
-- Name: meeting_reports id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meeting_reports ALTER COLUMN id SET DEFAULT nextval('public.meeting_reports_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: agenda_files; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.agenda_files (id, agenda_id, file_name, file_path, file_size, file_type, uploaded_by, created_at, is_active, deleted_at) FROM stdin;
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audit_logs (id, username, actiontype, table_name, record_id, old_values, new_values, reason, ip_address, action, created_at, resource_type, resource_id, user_id, user_agent, description, details) FROM stdin;
\.


--
-- Data for Name: meeting_agendas; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.meeting_agendas (id, meeting_number, agenda_number, agenda_topic, agenda_type, submitting_department, description, file_path, file_size, created_at, updated_at, created_by, is_active, deleted_at, updated_by) FROM stdin;
\.


--
-- Data for Name: meeting_files; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.meeting_files (id, meeting_id, file_name, file_path, file_size, file_type, uploaded_by, created_at) FROM stdin;
\.


--
-- Data for Name: meeting_reports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.meeting_reports (id, meeting_number, meeting_title, meeting_date, meeting_time, location, department, file_path, file_size, created_at, updated_at, created_by, updated_by, is_active, deleted_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, username, role, department, created_at, is_active) FROM stdin;
1	97	secretary	ธุรการ	2025-11-17 09:47:23.397402	t
2	1	manager	กลุ่มงานยุทธ์และประกันฯ	2025-11-17 09:47:23.397402	t
3	533	manager	กลุ่มงานสุขภาพดิจิทัล	2025-11-17 09:47:23.397402	t
\.


--
-- Name: agenda_files_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.agenda_files_id_seq', 25, true);


--
-- Name: audit_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.audit_logs_id_seq', 767, true);


--
-- Name: meeting_agendas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.meeting_agendas_id_seq', 30, true);


--
-- Name: meeting_files_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.meeting_files_id_seq', 6, true);


--
-- Name: meeting_reports_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.meeting_reports_id_seq', 12, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 11, true);


--
-- Name: agenda_files agenda_files_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.agenda_files
    ADD CONSTRAINT agenda_files_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: meeting_agendas meeting_agendas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meeting_agendas
    ADD CONSTRAINT meeting_agendas_pkey PRIMARY KEY (id);


--
-- Name: meeting_files meeting_files_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meeting_files
    ADD CONSTRAINT meeting_files_pkey PRIMARY KEY (id);


--
-- Name: meeting_reports meeting_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meeting_reports
    ADD CONSTRAINT meeting_reports_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: idx_agenda_department; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_agenda_department ON public.meeting_agendas USING btree (submitting_department);


--
-- Name: idx_agenda_files_agenda_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_agenda_files_agenda_id ON public.agenda_files USING btree (agenda_id);


--
-- Name: idx_agenda_files_is_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_agenda_files_is_active ON public.agenda_files USING btree (is_active) WHERE (is_active = true);


--
-- Name: idx_agenda_meeting_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_agenda_meeting_number ON public.meeting_agendas USING btree (meeting_number);


--
-- Name: idx_agenda_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_agenda_number ON public.meeting_agendas USING btree (agenda_number);


--
-- Name: idx_agenda_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_agenda_type ON public.meeting_agendas USING btree (agenda_type);


--
-- Name: idx_audit_logs_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_logs_created_at ON public.audit_logs USING btree (created_at);


--
-- Name: idx_audit_logs_resource; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_logs_resource ON public.audit_logs USING btree (resource_type, resource_id);


--
-- Name: idx_audit_logs_username; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_logs_username ON public.audit_logs USING btree (username);


--
-- Name: idx_meeting_agendas_is_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_meeting_agendas_is_active ON public.meeting_agendas USING btree (is_active) WHERE (is_active = true);


--
-- Name: idx_meeting_files_meeting_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_meeting_files_meeting_id ON public.meeting_files USING btree (meeting_id);


--
-- Name: idx_meeting_reports_is_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_meeting_reports_is_active ON public.meeting_reports USING btree (is_active) WHERE (is_active = true);


--
-- Name: idx_unique_meeting_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_unique_meeting_number ON public.meeting_reports USING btree (meeting_number);


--
-- Name: idx_users_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_role ON public.users USING btree (role);


--
-- Name: idx_users_username; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_username ON public.users USING btree (username);


--
-- Name: meeting_agendas update_meeting_agendas_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_meeting_agendas_updated_at BEFORE UPDATE ON public.meeting_agendas FOR EACH ROW EXECUTE FUNCTION public.update_agenda_updated_at_column();


--
-- Name: meeting_reports update_meeting_reports_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_meeting_reports_updated_at BEFORE UPDATE ON public.meeting_reports FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: agenda_files agenda_files_agenda_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.agenda_files
    ADD CONSTRAINT agenda_files_agenda_id_fkey FOREIGN KEY (agenda_id) REFERENCES public.meeting_agendas(id);


--
-- Name: meeting_agendas meeting_agendas_meeting_number_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meeting_agendas
    ADD CONSTRAINT meeting_agendas_meeting_number_fkey FOREIGN KEY (meeting_number) REFERENCES public.meeting_reports(meeting_number) ON DELETE CASCADE;


--
-- Name: meeting_files meeting_files_meeting_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meeting_files
    ADD CONSTRAINT meeting_files_meeting_id_fkey FOREIGN KEY (meeting_id) REFERENCES public.meeting_reports(id);


--
-- PostgreSQL database dump complete
--

\unrestrict YjLZW3cPcr0XwIVNFX005eHJtT5CyIQeYqYdQir5vp5Hx3Q5EWKRlcQ1fJjFNLi

