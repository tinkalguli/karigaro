# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.0].define(version: 2026_07_25_084200) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "active_storage_attachments", force: :cascade do |t|
    t.string "name", null: false
    t.string "record_type", null: false
    t.bigint "record_id", null: false
    t.bigint "blob_id", null: false
    t.datetime "created_at", null: false
    t.index ["blob_id"], name: "index_active_storage_attachments_on_blob_id"
    t.index ["record_type", "record_id", "name", "blob_id"], name: "index_active_storage_attachments_uniqueness", unique: true
  end

  create_table "active_storage_blobs", force: :cascade do |t|
    t.string "key", null: false
    t.string "filename", null: false
    t.string "content_type"
    t.text "metadata"
    t.string "service_name", null: false
    t.bigint "byte_size", null: false
    t.string "checksum"
    t.datetime "created_at", null: false
    t.index ["key"], name: "index_active_storage_blobs_on_key", unique: true
  end

  create_table "active_storage_variant_records", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.string "variation_digest", null: false
    t.index ["blob_id", "variation_digest"], name: "index_active_storage_variant_records_uniqueness", unique: true
  end

  create_table "addresses", force: :cascade do |t|
    t.string "addressable_type", null: false
    t.bigint "addressable_id", null: false
    t.bigint "city_id", null: false
    t.text "full_address", null: false
    t.string "landmark"
    t.string "apartment_floor"
    t.text "formatted_address"
    t.decimal "latitude", precision: 10, scale: 6
    t.decimal "longitude", precision: 10, scale: 6
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["addressable_type", "addressable_id"], name: "index_addresses_on_addressable"
    t.index ["city_id"], name: "index_addresses_on_city_id"
  end

  create_table "audit_logs", force: :cascade do |t|
    t.bigint "user_id"
    t.string "auditable_type", null: false
    t.bigint "auditable_id", null: false
    t.string "action", null: false
    t.jsonb "audited_changes", default: {}, null: false
    t.string "ip_address"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["action"], name: "index_audit_logs_on_action"
    t.index ["auditable_type", "auditable_id"], name: "index_audit_logs_on_auditable"
    t.index ["created_at"], name: "index_audit_logs_on_created_at"
    t.index ["user_id"], name: "index_audit_logs_on_user_id"
  end

  create_table "booking_photos", force: :cascade do |t|
    t.bigint "booking_id", null: false
    t.string "caption"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["booking_id"], name: "index_booking_photos_on_booking_id"
  end

  create_table "bookings", force: :cascade do |t|
    t.string "number", null: false
    t.bigint "customer_id", null: false
    t.bigint "service_id", null: false
    t.bigint "city_id", null: false
    t.bigint "technician_id"
    t.string "booking_type", null: false
    t.string "status", default: "pending", null: false
    t.date "preferred_date"
    t.string "preferred_time_slot"
    t.text "description", null: false
    t.text "admin_notes"
    t.decimal "tatkal_fee_amount", precision: 10, scale: 2, default: "0.0", null: false
    t.datetime "confirmed_at"
    t.datetime "assigned_at"
    t.datetime "started_at"
    t.datetime "completed_at"
    t.datetime "cancelled_at"
    t.string "cancellation_reason"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["booking_type"], name: "index_bookings_on_booking_type"
    t.index ["city_id", "status"], name: "index_bookings_on_city_id_and_status"
    t.index ["city_id"], name: "index_bookings_on_city_id"
    t.index ["created_at"], name: "index_bookings_on_created_at"
    t.index ["customer_id"], name: "index_bookings_on_customer_id"
    t.index ["number"], name: "index_bookings_on_number", unique: true
    t.index ["preferred_date"], name: "index_bookings_on_preferred_date"
    t.index ["service_id"], name: "index_bookings_on_service_id"
    t.index ["status"], name: "index_bookings_on_status"
    t.index ["technician_id"], name: "index_bookings_on_technician_id"
    t.check_constraint "booking_type::text = ANY (ARRAY['tatkal'::character varying, 'normal'::character varying, 'contract'::character varying]::text[])", name: "bookings_booking_type_check"
    t.check_constraint "status::text = ANY (ARRAY['pending'::character varying, 'confirmed'::character varying, 'assigned'::character varying, 'technician_on_way'::character varying, 'work_started'::character varying, 'completed'::character varying, 'cancelled'::character varying]::text[])", name: "bookings_status_check"
  end

  create_table "cities", force: :cascade do |t|
    t.string "name", null: false
    t.string "slug", null: false
    t.string "state", null: false
    t.string "country", default: "India", null: false
    t.decimal "center_latitude", precision: 10, scale: 6
    t.decimal "center_longitude", precision: 10, scale: 6
    t.integer "service_radius_km", default: 25, null: false
    t.boolean "active", default: true, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["active"], name: "index_cities_on_active"
    t.index ["slug"], name: "index_cities_on_slug", unique: true
  end

  create_table "city_services", force: :cascade do |t|
    t.bigint "city_id", null: false
    t.bigint "service_id", null: false
    t.boolean "active", default: true, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["city_id", "service_id"], name: "index_city_services_on_city_id_and_service_id", unique: true
    t.index ["city_id"], name: "index_city_services_on_city_id"
    t.index ["service_id"], name: "index_city_services_on_service_id"
  end

  create_table "customers", force: :cascade do |t|
    t.string "full_name", null: false
    t.string "phone", null: false
    t.string "whatsapp_number"
    t.string "email"
    t.bigint "user_id"
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["email"], name: "index_customers_on_email"
    t.index ["phone"], name: "index_customers_on_phone", unique: true
    t.index ["user_id"], name: "index_customers_on_user_id"
  end

  create_table "payments", force: :cascade do |t|
    t.bigint "booking_id", null: false
    t.decimal "amount", precision: 10, scale: 2, null: false
    t.string "currency", default: "INR", null: false
    t.string "status", default: "pending", null: false
    t.string "payment_method"
    t.string "external_reference"
    t.jsonb "metadata", default: {}, null: false
    t.datetime "paid_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["booking_id"], name: "index_payments_on_booking_id"
    t.index ["external_reference"], name: "index_payments_on_external_reference"
    t.index ["status"], name: "index_payments_on_status"
    t.check_constraint "status::text = ANY (ARRAY['pending'::character varying, 'paid'::character varying, 'failed'::character varying, 'refunded'::character varying]::text[])", name: "payments_status_check"
  end

  create_table "services", force: :cascade do |t|
    t.string "name", null: false
    t.string "slug", null: false
    t.text "description"
    t.string "icon"
    t.jsonb "examples", default: [], null: false
    t.integer "position", default: 0, null: false
    t.boolean "active", default: true, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["active", "position"], name: "index_services_on_active_and_position"
    t.index ["slug"], name: "index_services_on_slug", unique: true
  end

  create_table "settings", force: :cascade do |t|
    t.string "key", null: false
    t.jsonb "value"
    t.string "value_type", default: "string", null: false
    t.text "description"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["key"], name: "index_settings_on_key", unique: true
  end

  create_table "technician_services", force: :cascade do |t|
    t.bigint "technician_id", null: false
    t.bigint "service_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["service_id"], name: "index_technician_services_on_service_id"
    t.index ["technician_id", "service_id"], name: "index_technician_services_on_technician_id_and_service_id", unique: true
    t.index ["technician_id"], name: "index_technician_services_on_technician_id"
  end

  create_table "technicians", force: :cascade do |t|
    t.bigint "city_id", null: false
    t.string "full_name", null: false
    t.string "phone", null: false
    t.string "email"
    t.jsonb "skills", default: [], null: false
    t.string "status", default: "offline", null: false
    t.decimal "current_latitude", precision: 10, scale: 6
    t.decimal "current_longitude", precision: 10, scale: 6
    t.datetime "location_updated_at"
    t.boolean "active", default: true, null: false
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["city_id", "status"], name: "index_technicians_on_city_id_and_status"
    t.index ["city_id"], name: "index_technicians_on_city_id"
    t.index ["phone"], name: "index_technicians_on_phone", unique: true
    t.check_constraint "status::text = ANY (ARRAY['available'::character varying, 'busy'::character varying, 'offline'::character varying]::text[])", name: "technicians_status_check"
  end

  create_table "users", force: :cascade do |t|
    t.string "email", null: false
    t.string "password_digest", null: false
    t.string "full_name", null: false
    t.string "phone"
    t.string "role", default: "admin", null: false
    t.boolean "active", default: true, null: false
    t.datetime "last_login_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["email"], name: "index_users_on_email", unique: true
    t.check_constraint "role::text = ANY (ARRAY['super_admin'::character varying, 'admin'::character varying, 'staff'::character varying, 'customer'::character varying]::text[])", name: "users_role_check"
  end

  add_foreign_key "active_storage_attachments", "active_storage_blobs", column: "blob_id"
  add_foreign_key "active_storage_variant_records", "active_storage_blobs", column: "blob_id"
  add_foreign_key "addresses", "cities"
  add_foreign_key "audit_logs", "users"
  add_foreign_key "booking_photos", "bookings"
  add_foreign_key "bookings", "cities"
  add_foreign_key "bookings", "customers"
  add_foreign_key "bookings", "services"
  add_foreign_key "bookings", "technicians"
  add_foreign_key "city_services", "cities"
  add_foreign_key "city_services", "services"
  add_foreign_key "customers", "users"
  add_foreign_key "payments", "bookings"
  add_foreign_key "technician_services", "services"
  add_foreign_key "technician_services", "technicians"
  add_foreign_key "technicians", "cities"
end
