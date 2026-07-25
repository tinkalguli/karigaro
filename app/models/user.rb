# frozen_string_literal: true

# Staff account for the admin panel. The `customer` role is reserved for
# future OTP-based customer logins.
class User < ApplicationRecord
  has_secure_password

  ROLES = %w[super_admin admin staff customer].freeze
  ADMIN_ROLES = %w[super_admin admin staff].freeze

  has_many :audit_logs, dependent: :nullify
  has_one :customer, dependent: :nullify

  validates :email, presence: true, uniqueness: { case_sensitive: false },
                    format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :full_name, presence: true
  validates :role, inclusion: { in: ROLES }
  validates :password, length: { minimum: 8 }, allow_nil: true

  scope :active, -> { where(active: true) }

  normalizes :email, with: ->(email) { email.strip.downcase }

  def admin?
    ADMIN_ROLES.include?(role)
  end

  def super_admin?
    role == "super_admin"
  end

  def track_login!
    update_column(:last_login_at, Time.current)
  end
end
