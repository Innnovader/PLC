// Tipos generados manualmente a partir de supabase/migrations/0001_init.sql
// Reemplazar por `supabase gen types typescript` una vez conectado el proyecto real.

export type AppRole = "super_admin" | "analista" | "lector";
export type SentimentType = "positivo" | "neutro" | "negativo";
export type RelevanceType = "alta" | "media" | "baja";
export type ChamberType = "senado" | "camara";
export type BillStatus =
  | "radicado"
  | "primer_debate"
  | "segundo_debate"
  | "tercer_debate"
  | "cuarto_debate"
  | "conciliacion"
  | "sancionado"
  | "archivado"
  | "retirado";
export type AlignmentType = "alineado" | "parcial" | "disidente" | "sin_posicion";
export type ControlEntityType =
  | "procuraduria"
  | "contraloria"
  | "fiscalia"
  | "defensoria"
  | "ipl"
  | "fedesarrollo"
  | "dejusticia"
  | "anif"
  | "banrep"
  | "otro";
export type TerritorialOfficeType = "gobernacion" | "alcaldia" | "concejal" | "diputado";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          email: string | null;
          role: AppRole;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & { id: string };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
      };
      parliamentarians: {
        Row: {
          id: string;
          full_name: string;
          chamber: ChamberType;
          department: string;
          commission: string | null;
          party: string;
          is_dnl_leadership: boolean;
          photo_url: string | null;
          bio: string | null;
          email: string | null;
          x_handle: string | null;
          instagram_handle: string | null;
          term_start: string;
          term_end: string;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["parliamentarians"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["parliamentarians"]["Row"]>;
      };
      bills_tracker: {
        Row: {
          id: string;
          bill_number: string;
          title: string;
          summary: string | null;
          ai_summary: string | null;
          status: BillStatus;
          chamber: ChamberType;
          author_id: string | null;
          co_authors: string[];
          rapporteur_id: string | null;
          dnl_position: AlignmentType;
          topic_tags: string[];
          filed_at: string;
          last_action_at: string | null;
          source_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["bills_tracker"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["bills_tracker"]["Row"]>;
      };
      coyuntura_news: {
        Row: {
          id: string;
          title: string;
          summary: string | null;
          ai_summary: string | null;
          content: string | null;
          category: string;
          sentiment: SentimentType;
          relevance: RelevanceType;
          entities: string[];
          topic_tags: string[];
          source_name: string;
          source_url: string;
          author: string | null;
          published_at: string;
          ingested_at: string;
          content_hash: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["coyuntura_news"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["coyuntura_news"]["Row"]>;
      };
      x_tweets: {
        Row: {
          id: string;
          tweet_id: string;
          author_handle: string;
          author_name: string | null;
          author_category: string;
          content: string;
          sentiment: SentimentType;
          is_dnl_relevant: boolean;
          likes_count: number;
          reposts_count: number;
          replies_count: number;
          tweet_url: string;
          published_at: string;
          ingested_at: string;
          content_hash: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["x_tweets"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["x_tweets"]["Row"]>;
      };
      control_alerts: {
        Row: {
          id: string;
          entity: ControlEntityType;
          alert_type: string;
          title: string;
          summary: string | null;
          ai_summary: string | null;
          political_impact: RelevanceType;
          related_parliamentarian_id: string | null;
          topic_tags: string[];
          source_name: string;
          source_url: string;
          published_at: string;
          ingested_at: string;
          content_hash: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["control_alerts"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["control_alerts"]["Row"]>;
      };
      territorial_power: {
        Row: {
          id: string;
          office_type: TerritorialOfficeType;
          department: string;
          municipality: string | null;
          holder_name: string;
          party: string;
          is_coalition: boolean;
          coalition_partners: string[];
          contact_email: string | null;
          contact_phone: string | null;
          management_score: number | null;
          term_start: string;
          term_end: string;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["territorial_power"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["territorial_power"]["Row"]>;
      };
    };
  };
}
