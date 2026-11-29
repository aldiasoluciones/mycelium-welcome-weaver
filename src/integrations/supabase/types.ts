export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      changelog: {
        Row: {
          author: string
          created_at: string
          entity_id: string | null
          entity_title: string
          entity_type: string
          id: string
          reason: string
          version: number | null
        }
        Insert: {
          author: string
          created_at?: string
          entity_id?: string | null
          entity_title: string
          entity_type: string
          id?: string
          reason?: string
          version?: number | null
        }
        Update: {
          author?: string
          created_at?: string
          entity_id?: string | null
          entity_title?: string
          entity_type?: string
          id?: string
          reason?: string
          version?: number | null
        }
        Relationships: []
      }
      collaborator_profiles: {
        Row: {
          area: string
          avatar: string
          bio: string
          collaborate: string
          contact: string
          created_at: string
          id: string
          name: string
          ritual: string
          superpowers: string[]
          title: string
          tools: string[]
          tutor: string
          updated_at: string
          vibe: string
        }
        Insert: {
          area?: string
          avatar?: string
          bio?: string
          collaborate?: string
          contact?: string
          created_at?: string
          id?: string
          name: string
          ritual?: string
          superpowers?: string[]
          title?: string
          tools?: string[]
          tutor?: string
          updated_at?: string
          vibe?: string
        }
        Update: {
          area?: string
          avatar?: string
          bio?: string
          collaborate?: string
          contact?: string
          created_at?: string
          id?: string
          name?: string
          ritual?: string
          superpowers?: string[]
          title?: string
          tools?: string[]
          tutor?: string
          updated_at?: string
          vibe?: string
        }
        Relationships: []
      }
      docs: {
        Row: {
          author: string
          category: string
          content: string
          id: string
          title: string
          updated_at: string
          version: number
        }
        Insert: {
          author?: string
          category?: string
          content?: string
          id?: string
          title: string
          updated_at?: string
          version?: number
        }
        Update: {
          author?: string
          category?: string
          content?: string
          id?: string
          title?: string
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      friction_pulses: {
        Row: {
          analyzed_at: string | null
          answer: string
          area: string
          contact: string
          created_at: string
          gap_id: string | null
          id: string
          journal_pattern_key: string | null
          origin: string
          resolved_at: string | null
          situation: string
          sources: Json
          status: string
          title: string
        }
        Insert: {
          analyzed_at?: string | null
          answer?: string
          area?: string
          contact?: string
          created_at?: string
          gap_id?: string | null
          id?: string
          journal_pattern_key?: string | null
          origin?: string
          resolved_at?: string | null
          situation: string
          sources?: Json
          status?: string
          title: string
        }
        Update: {
          analyzed_at?: string | null
          answer?: string
          area?: string
          contact?: string
          created_at?: string
          gap_id?: string | null
          id?: string
          journal_pattern_key?: string | null
          origin?: string
          resolved_at?: string | null
          situation?: string
          sources?: Json
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "friction_pulses_gap_id_fkey"
            columns: ["gap_id"]
            isOneToOne: true
            referencedRelation: "gaps"
            referencedColumns: ["id"]
          },
        ]
      }
      gaps: {
        Row: {
          count: number
          id: string
          last_asked: string
          question: string
          status: string
          suggested_contact: string
        }
        Insert: {
          count?: number
          id?: string
          last_asked?: string
          question: string
          status?: string
          suggested_contact?: string
        }
        Update: {
          count?: number
          id?: string
          last_asked?: string
          question?: string
          status?: string
          suggested_contact?: string
        }
        Relationships: []
      }
      milestones: {
        Row: {
          description: string
          id: string
          period: string
          sort: number
          status: string
          title: string
        }
        Insert: {
          description?: string
          id?: string
          period: string
          sort?: number
          status?: string
          title: string
        }
        Update: {
          description?: string
          id?: string
          period?: string
          sort?: number
          status?: string
          title?: string
        }
        Relationships: []
      }
      onboarding_tasks: {
        Row: {
          description: string
          done: boolean
          id: string
          phase: string
          sort: number
          title: string
        }
        Insert: {
          description?: string
          done?: boolean
          id?: string
          phase: string
          sort?: number
          title: string
        }
        Update: {
          description?: string
          done?: boolean
          id?: string
          phase?: string
          sort?: number
          title?: string
        }
        Relationships: []
      }
      roles: {
        Row: {
          agent: string | null
          area: string
          collaborate: string
          contact: string
          deliverables: string[]
          id: string
          name: string
          responsibilities: string[]
          summary: string
          title: string
          tools: string[]
          updated_at: string
        }
        Insert: {
          agent?: string | null
          area?: string
          collaborate?: string
          contact?: string
          deliverables?: string[]
          id?: string
          name: string
          responsibilities?: string[]
          summary?: string
          title: string
          tools?: string[]
          updated_at?: string
        }
        Update: {
          agent?: string | null
          area?: string
          collaborate?: string
          contact?: string
          deliverables?: string[]
          id?: string
          name?: string
          responsibilities?: string[]
          summary?: string
          title?: string
          tools?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      shift_journals: {
        Row: {
          activities: string
          asset: string
          asset_key: string
          author: string
          created_at: string
          doc_id: string
          handover: string
          id: string
          lesson: string
          news: string
          observation: string
          occurred_at: string
          profile_id: string | null
          shared_consent: boolean
          shift: string
        }
        Insert: {
          activities?: string
          asset: string
          asset_key: string
          author: string
          created_at?: string
          doc_id: string
          handover?: string
          id: string
          lesson?: string
          news: string
          observation: string
          occurred_at: string
          profile_id?: string | null
          shared_consent: boolean
          shift: string
        }
        Update: {
          activities?: string
          asset?: string
          asset_key?: string
          author?: string
          created_at?: string
          doc_id?: string
          handover?: string
          id?: string
          lesson?: string
          news?: string
          observation?: string
          occurred_at?: string
          profile_id?: string | null
          shared_consent?: boolean
          shift?: string
        }
        Relationships: [
          {
            foreignKeyName: "shift_journals_doc_id_fkey"
            columns: ["doc_id"]
            isOneToOne: true
            referencedRelation: "docs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_journals_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "collaborator_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      decide_friction_pulse: {
        Args: { p_action: string; p_id: string }
        Returns: undefined
      }
      save_shift_journal: {
        Args: { p_content: string; p_entry: Json }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
