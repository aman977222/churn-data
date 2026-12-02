import streamlit as st
import pandas as pd
import numpy as np
import pickle
from sklearn.preprocessing import LabelEncoder,StandardScaler

# encoder = LabelEncoder()
# Label_Encoder =LabelEncoder()
scaler = StandardScaler()

model = pickle.load(open("01_lg_churn_model.pkl","rb"))

st.title("Logistic Regression Model for churn data ")

gender = st.selectbox('select gender :', options=['Female','male'])
Seniorcitizen = st.selectbox('select Seniorcitizen :' ,options=['yes','no'])
Partner = st.selectbox('Do you have Partner :' ,options=['yes','no'])
Dependents = st.selectbox('Are you Dependents on other :' ,options=['yes','no'])
tenure = st.text_input("Enter your tenure : ")
Phoneservice = st.selectbox('Do you have Phoneservice :', options=['yes','no'])
multiline = st.selectbox('Do you have multiline service :', options=['yes','no','no phone service'])
Contact = st.selectbox('your Contact :', options=['one year','two year','Month-to-month'])
totalcharge = st.text_input("Enter your total charge : ")

# def predictive(gender,SeniorCitizen,Partner,Dependents,tenure,PhoneService,MultipleLines,Contract,TotalCharges):
#     encoded = [
#         0 if gender == 'Female' else 1,
#         1 if SeniorCitizen == 'yes' else 0,
#         1 if Partner == 'yes' else 0,
#         1 if Dependents == 'yes' else 0,
#         float(tenure),
#         1 if PhoneService == 'yes' else 0,
#         {'no': 0, 'no phone service': 1, 'yes': 2}[MultipleLines],
#         {'Month-to-month': 0, 'one year': 1, 'two year': 2}[Contract],
#         float(TotalCharges),
#     ]
#     return model.predict([encoded])[0]
  
def predictve(gender,SeniorCitizen,Partner,Dependents,tenure,PhoneService,MultipleLines,Contract,TotalCharges):
  data={
      'gender':[gender],
      'SeniorCitizen':[SeniorCitizen],
      'Partner':[Partner],
      'Dependents':[Dependents],
      'tenure':[tenure],
      'PhoneService':[PhoneService],
      'MultipleLines':[MultipleLines],
      'Contract':[Contract],
      'TotalCharges':[TotalCharges]
  }
  df_data = pd.DataFrame(data)  
  categorical_cols = ['gender', 'Partner', 'Dependents', 'PhoneService', 'MultipleLines', 'Contract']
  encoders = {}
  for col in categorical_cols:
    encoders[col] = LabelEncoder()
    df_data[col] = encoders[col].fit_transform(df_data[col])
  df_scaled = scaler.fit_transform(df_data)
  result = model.predict(df_scaled).reshape(1,-1)
  return result[0]


if st.button('predict'):
    result=predictve(gender,Seniorcitizen,Partner,Dependents,tenure,Phoneservice,multiline,Contact,totalcharge)
    if result == 0:
        st.write("Not Churn")
    else:
        st.write("Churn")