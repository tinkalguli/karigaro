# frozen_string_literal: true

class PaymentBlueprint < Blueprinter::Base
  identifier :id

  fields :currency, :status, :payment_method, :external_reference, :paid_at, :created_at

  field :amount do |payment|
    payment.amount.to_f
  end
end
