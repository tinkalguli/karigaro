# frozen_string_literal: true

# Staff accounts (admin panel). Customers book without login initially;
# future OTP-based customer logins will also live here via the `role` column.
class CreateUsers < ActiveRecord::Migration[8.0]
  def change
    create_table :users do |t|
      t.string :email, null: false
      t.string :password_digest, null: false
      t.string :full_name, null: false
      t.string :phone
      t.string :role, null: false, default: "admin"
      t.boolean :active, null: false, default: true
      t.datetime :last_login_at

      t.timestamps
    end

    add_index :users, :email, unique: true
    add_check_constraint :users,
                         "role IN ('super_admin', 'admin', 'staff', 'customer')",
                         name: "users_role_check"
  end
end
