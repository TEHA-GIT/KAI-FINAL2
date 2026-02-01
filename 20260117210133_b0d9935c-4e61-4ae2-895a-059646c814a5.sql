-- Consent-based user memories (MVP)

-- Utility function for updated_at (safe to CREATE OR REPLACE)
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Table: kai_memories
CREATE TABLE IF NOT EXISTS public.kai_memories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  type TEXT NOT NULL,
  label TEXT NOT NULL,
  value TEXT NOT NULL,
  description TEXT,
  editable BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_kai_memories_user_id ON public.kai_memories(user_id);
CREATE INDEX IF NOT EXISTS idx_kai_memories_type ON public.kai_memories(type);

DROP TRIGGER IF EXISTS update_kai_memories_updated_at ON public.kai_memories;
CREATE TRIGGER update_kai_memories_updated_at
BEFORE UPDATE ON public.kai_memories
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.kai_memories ENABLE ROW LEVEL SECURITY;

-- RLS policies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='kai_memories' AND policyname='Users can view their own kai memories'
  ) THEN
    CREATE POLICY "Users can view their own kai memories"
    ON public.kai_memories
    FOR SELECT
    USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='kai_memories' AND policyname='Users can create their own kai memories'
  ) THEN
    CREATE POLICY "Users can create their own kai memories"
    ON public.kai_memories
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='kai_memories' AND policyname='Users can update their own kai memories'
  ) THEN
    CREATE POLICY "Users can update their own kai memories"
    ON public.kai_memories
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='kai_memories' AND policyname='Users can delete their own kai memories'
  ) THEN
    CREATE POLICY "Users can delete their own kai memories"
    ON public.kai_memories
    FOR DELETE
    USING (auth.uid() = user_id);
  END IF;
END$$;