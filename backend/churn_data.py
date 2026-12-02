import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import pickle
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score
from sklearn.preprocessing import StandardScaler,LabelEncoder


df = pd.read_csv("churn.csv")
# print(df)

colume_to_keep=['gender','SeniorCitizen','Partner','Dependents','tenure','PhoneService','MultipleLines','Contract','TotalCharges','Churn']

df=df[colume_to_keep]
# print(df)

categorical_cols = ['gender', 'Partner', 'Dependents', 'PhoneService', 'MultipleLines', 'Contract','Churn']
encoders = {}
for col in categorical_cols:
  encoders[col] = LabelEncoder()
  df[col] = encoders[col].fit_transform(df[col])

x =df.drop('Churn',axis=1)
y =df['Churn']

x_train,x_test,y_train,y_test = train_test_split(x,y,test_size=0.2,random_state=42)

x_train['TotalCharges'] = pd.to_numeric(x_train['TotalCharges'], errors='coerce')
x_test['TotalCharges']=pd.to_numeric(x_test['TotalCharges'],errors='coerce')

train_mean = x_train['TotalCharges'].mean()

x_train['TotalCharges'] = x_train['TotalCharges'].fillna(train_mean)
x_test['TotalCharges'] = x_test['TotalCharges'].fillna(train_mean)

scaler = StandardScaler()
x_train_scaled = scaler.fit_transform(x_train)
x_test_scaled = scaler.transform(x_test)

lg = LogisticRegression()
lg.fit(x_train_scaled,y_train)
y_pred = lg.predict(x_test_scaled)

# print(accuracy_score(y_test,y_pred))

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
  for col in categorical_cols:
    df_data[col] = encoders[col].transform(df_data[col])
  df_scaled = scaler.transform(df_data)
  result = lg.predict(df_scaled).reshape(1,-1)
  return result[0]

gender = "Female"
Seniorcitizen = 0
Partner = "Yes"
Dependents = "No"
tenure = 1
Phoneservice = "No"
multiline = "No phone service"
Contact = "Month-to-month"
totalcharge = 29.85

result = predictve(gender,Seniorcitizen,Partner,Dependents,tenure,Phoneservice,multiline,Contact,totalcharge)

if (result == 0):
  print("Not Churn")
else:
  print("Churn")

pickle.dump(lg,open("01_lg_churn_model.pkl","wb"))