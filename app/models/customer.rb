# frozen_string_literal: true

# A person who books services. Identified by phone number — no login needed.
class Customer < ApplicationRecord
  INDIAN_PHONE_REGEX = /\A[6-9]\d{9}\z/

  belongs_to :user, optional: true
  has_many :bookings, dependent: :restrict_with_error
  has_many :addresses, as: :addressable, dependent: :destroy

  validates :full_name, presence: true, length: { maximum: 100 }
  validates :phone, presence: true, uniqueness: true,
                    format: { with: INDIAN_PHONE_REGEX, message: "must be a valid 10-digit Indian mobile number" }
  validates :whatsapp_number, format: { with: INDIAN_PHONE_REGEX }, allow_blank: true
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP }, allow_blank: true

  normalizes :phone, :whatsapp_number, with: ->(value) { value.to_s.gsub(/\D/, "").delete_prefix("91").last(10) }
  normalizes :email, with: ->(email) { email.strip.downcase.presence }

  # Upserts by phone so repeat customers keep one record across bookings.
  def self.find_or_update_by_phone!(attributes)
    customer = find_or_initialize_by(phone: attributes[:phone].to_s.gsub(/\D/, "").delete_prefix("91").last(10))
    customer.assign_attributes(attributes.except(:phone).compact_blank)
    customer.save!
    customer
  end
end
